// RNCWEB · capturador com relógio virtual: congela o tempo da página e avança quadro a quadro,
// assim WebGL pesado no swiftshader sai liso a 60 fps mesmo levando segundos por quadro.
const { chromium } = require('playwright');
const fs = require('fs');
const { spawn } = require('child_process');

const plano = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const so = process.argv[3];

const relogioVirtual = () => {
  let agora = 0;
  const base = Date.now();
  const fila = new Map();
  let proximo = 1;
  const perfOriginal = performance.now.bind(performance);
  const inicioPerf = perfOriginal();
  performance.now = () => inicioPerf + agora;
  Date.now = () => base + agora;
  window.requestAnimationFrame = cb => { const id = proximo++; fila.set(id, cb); return id; };
  window.cancelAnimationFrame = id => fila.delete(id);
  const animacoes = new Map();
  window.__passo = dt => {
    agora += dt;
    for (const a of document.getAnimations()) {
      if (!animacoes.has(a)) { animacoes.set(a, { t0: agora - dt, c0: a.currentTime || 0 }); a.pause(); }
      const r = animacoes.get(a);
      try { a.currentTime = r.c0 + (agora - r.t0); } catch (e) {}
    }
    const cbs = [...fila.values()];
    fila.clear();
    for (const cb of cbs) { try { cb(inicioPerf + agora); } catch (e) { console.error(e); } }
  };
};

const suave = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const interpolar = (chaves, t) => {
  if (!chaves || !chaves.length) return null;
  if (t <= chaves[0][0]) return chaves[0].slice(1);
  for (let i = 1; i < chaves.length; i++) {
    const [ta, ...va] = chaves[i - 1];
    const [tb, ...vb] = chaves[i];
    if (t <= tb) { const k = suave((t - ta) / (tb - ta)); return va.map((v, j) => v + (vb[j] - v) * k); }
  }
  return chaves[chaves.length - 1].slice(1);
};

(async () => {
  const navegador = await chromium.launch({ args: ['--hide-scrollbars', '--autoplay-policy=no-user-gesture-required'] });
  for (const tomada of plano.tomadas) {
    if (so && tomada.nome !== so) continue;
    const saida = `${plano.pasta}/${tomada.nome}.mp4`;
    if (fs.existsSync(saida) && !so) { console.log('pulando', tomada.nome); continue; }
    const ctx = await navegador.newContext({
      viewport: { width: tomada.w, height: tomada.h },
      deviceScaleFactor: tomada.dpr || 1,
      isMobile: !!tomada.movel, hasTouch: !!tomada.movel,
      reducedMotion: 'no-preference',
    });
    await ctx.addInitScript(relogioVirtual);
    const pagina = await ctx.newPage();
    pagina.on('pageerror', e => console.log('  erro na página:', e.message.slice(0, 120)));
    await pagina.route(/wa\.me|api\.whatsapp/, r => r.abort());
    try { await pagina.goto(tomada.url, { waitUntil: 'networkidle', timeout: 60000 }); } catch (e) { console.log('  networkidle estourou, seguindo'); }
    await pagina.evaluate(() => document.fonts && document.fonts.ready);
    if (tomada.antes) await pagina.evaluate(tomada.antes);
    const fps = plano.fps || 60;
    const dt = 1000 / fps;
    for (let i = 0; i < (tomada.aquecer || 1.5) * fps; i++) {
      await pagina.evaluate(d => window.__passo(d), dt);
      if (i % 10 === 0) await pagina.waitForTimeout(5);
    }
    const ffmpeg = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', saida]);
    const total = Math.round(tomada.duracao * fps);
    const inicio = Date.now();
    let mouseAnterior = null;
    for (let f = 0; f < total; f++) {
      const t = f / fps;
      const rolagem = interpolar(tomada.rolagem, t);
      if (rolagem) await pagina.evaluate(y => window.scrollTo(0, y), rolagem[0]);
      const mouse = interpolar(tomada.mouse, t);
      if (mouse) {
        const arrastando = tomada.arrastar && t >= tomada.arrastar[0] && t <= tomada.arrastar[1];
        if (arrastando && !mouseAnterior) { await pagina.mouse.move(mouse[0], mouse[1]); await pagina.mouse.down(); }
        await pagina.mouse.move(mouse[0], mouse[1]);
        if (!arrastando && mouseAnterior) await pagina.mouse.up();
        mouseAnterior = arrastando ? mouse : null;
      }
      for (const acao of tomada.acoes || []) if (Math.round(acao.t * fps) === f) await pagina.evaluate(acao.js);
      await pagina.evaluate(d => window.__passo(d), dt);
      const quadro = await pagina.screenshot({ type: 'jpeg', quality: 94 });
      if (!ffmpeg.stdin.write(quadro)) await new Promise(r => ffmpeg.stdin.once('drain', r));
      if (f % 60 === 0) process.stdout.write(`  ${tomada.nome} ${f}/${total} ${((Date.now() - inicio) / 1000).toFixed(0)}s\r`);
    }
    ffmpeg.stdin.end();
    await new Promise(r => ffmpeg.on('close', r));
    console.log(`\n✓ ${tomada.nome} em ${((Date.now() - inicio) / 1000).toFixed(0)}s`);
    await ctx.close();
  }
  await navegador.close();
})();

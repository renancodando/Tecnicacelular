// RNCWEB · renderiza cada reel quadro a quadro (tempo controlado, sem depender do relógio do navegador)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const FPS = 30;
const REELS = ['reel-01-tela', 'reel-02-bateria', 'reel-03-oferta', 'reel-04-google', 'reel-05-nasce', 'reel-06-erros'];
const saida = path.resolve(__dirname, '..');

const [, , modo, ...filtro] = process.argv;
const previa = modo === 'previa';

(async () => {
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  pagina.on('pageerror', e => console.error('erro na página:', e.message));

  for (const nome of REELS.filter(n => !filtro.length || filtro.some(f => n.includes(f)))) {
    await pagina.goto('file://' + path.join(__dirname, nome + '.html'));
    await pagina.evaluate(() => V.pronto);
    const duracao = await pagina.evaluate(() => window.DURACAO);
    const canvas = await pagina.$('canvas');

    if (previa) {
      const pasta = path.join(__dirname, '.previa');
      fs.mkdirSync(pasta, { recursive: true });
      const tempos = (process.env.TEMPOS || '0.5,1.5,3,5.5,7,10,14').split(',').map(Number);
      for (const t of tempos) {
        await pagina.evaluate(t => window.quadro(t), t);
        await canvas.screenshot({ path: path.join(pasta, nome + '-' + t + '.png') });
      }
      console.log(nome, 'prévia ok');
      continue;
    }

    const arquivo = path.join(saida, nome + '.mp4');
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-r', String(FPS),
      '-movflags', '+faststart', arquivo], { stdio: ['pipe', 'inherit', 'inherit'] });
    const total = Math.round(duracao * FPS);
    for (let i = 0; i < total; i++) {
      await pagina.evaluate(t => window.quadro(t), i / FPS);
      const png = await canvas.screenshot({ type: 'png' });
      if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 90 === 0) console.log(nome, Math.round((i / total) * 100) + '%');
    }
    ff.stdin.end();
    await new Promise((ok, falha) => ff.on('close', cod => (cod ? falha(new Error('ffmpeg saiu com ' + cod)) : ok())));
    console.log('pronto:', arquivo);
  }
  await navegador.close();
})();

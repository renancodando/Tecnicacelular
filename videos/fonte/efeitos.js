(() => {
  'use strict';
  const { c, COR, faixa, saida, mix, semente, rgba, fonte } = V;

  const impulso = (t, tempos, forca = 1, queda = 12) =>
    tempos.reduce((s, ti) => s + (t >= ti ? Math.exp(-(t - ti) * queda) * forca : 0), 0);

  function camera(t, batidas, zooms, desenhar) {
    const tremor = impulso(t, batidas, 22);
    const zoom = 1 + impulso(t, zooms, 0.07, 7) + impulso(t, batidas, 0.03, 10);
    c.save();
    c.translate(540 + Math.sin(t * 97) * tremor, 960 + Math.cos(t * 83) * tremor);
    c.rotate(Math.sin(t * 61) * tremor * 0.0012);
    c.scale(zoom, zoom);
    c.translate(-540, -960);
    desenhar();
    c.restore();
  }

  function flash(t, tempos, cor = '#ffffff', forca = 0.75) {
    const a = impulso(t, tempos, forca, 14);
    if (a < 0.005) return;
    c.fillStyle = rgba(cor, Math.min(1, a));
    c.fillRect(0, 0, 1080, 1920);
  }

  // palavra entra "batendo" na tela: escala grande -> 1, com separação RGB que some no impacto
  function bater(palavras, x, y, t, ini, o = {}) {
    const tam = o.tam || 140, gap = o.gap || 0.12, fim = o.fim;
    c.save();
    fonte(o);
    c.textBaseline = 'alphabetic';
    c.textAlign = 'left';
    const esp = tam * 0.26;
    const ws = palavras.map(p => c.measureText(typeof p === 'string' ? p : p[0]).width);
    const total = ws.reduce((a, b) => a + b, 0) + esp * (palavras.length - 1);
    let px = x - total / 2;
    const saiK = fim == null ? 0 : saida(faixa(t, fim, fim + 0.25));
    palavras.forEach((p, i) => {
      const txt = typeof p === 'string' ? p : p[0], cor = typeof p === 'string' ? (o.cor || COR.texto) : p[1];
      const ti = ini + i * gap, k = faixa(t, ti, ti + 0.2);
      if (k <= 0 || saiK >= 1) { px += ws[i] + esp; return; }
      const e = saida(k), esc = mix(2.3, 1, e) * (1 - saiK * 0.4), sep = (1 - e) * 26 + saiK * 30;
      const cx = px + ws[i] / 2, cy = y - tam * 0.35;
      c.save();
      c.translate(cx, cy - saiK * 80);
      c.scale(esc, esc);
      c.translate(-cx, -cy);
      c.globalAlpha = Math.min(1, k * 3) * (1 - saiK);
      if (sep > 0.5) {
        c.globalCompositeOperation = 'lighter';
        c.fillStyle = 'rgba(255,40,60,.85)'; c.fillText(txt, px - sep, y);
        c.fillStyle = 'rgba(40,220,255,.85)'; c.fillText(txt, px + sep, y);
        c.globalCompositeOperation = 'source-over';
      }
      if (o.brilho) { c.shadowColor = rgba(cor.startsWith('#') ? cor : COR.laranja, 0.6); c.shadowBlur = 50; }
      c.fillStyle = cor;
      c.fillText(txt, px, y);
      c.restore();
      px += ws[i] + esp;
    });
    c.restore();
    return palavras.map((_, i) => ini + i * gap);
  }

  function particulas(t, t0, x, y, o = {}) {
    const vida = o.vida || 1.4, lt = t - t0;
    if (lt < 0 || lt > vida) return;
    const r = semente(o.semente || 7), n = o.n || 60;
    const cores = o.cores || [COR.laranja, COR.pessego, '#ffffff'];
    for (let i = 0; i < n; i++) {
      const ang = r() * Math.PI * 2, vel = (o.vel || 900) * (0.3 + r() * 0.9);
      const px = x + Math.cos(ang) * vel * lt, py = y + Math.sin(ang) * vel * lt + 900 * lt * lt * (o.gravidade != null ? o.gravidade : 1);
      const tam = (4 + r() * 10) * (1 - lt / vida);
      c.save();
      c.globalAlpha = 1 - lt / vida;
      c.fillStyle = cores[i % cores.length];
      c.translate(px, py);
      c.rotate(lt * (r() * 12 - 6));
      if (i % 3) c.fillRect(-tam, -tam * 0.4, tam * 2, tam * 0.8);
      else { c.beginPath(); c.arc(0, 0, tam * 0.7, 0, 7); c.fill(); }
      c.restore();
    }
  }

  // dígitos girando tipo caça-níquel, cada coluna parando um pouco depois da anterior
  function rolar(de, para, x, y, t, ini, o = {}) {
    const tam = o.tam || 220, dur = o.dur || 0.9;
    const a = String(de), b = String(para);
    c.save();
    fonte({ tam, peso: 800, mono: !!o.mono, espaco: -tam * 0.03 });
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const larg = c.measureText('0').width * 1.02;
    const x0 = x - (larg * b.length) / 2 + larg / 2;
    for (let j = 0; j < b.length; j++) {
      const k = saida(faixa(t, ini + j * 0.12, ini + dur + j * 0.18));
      const ini_d = +a[j] || 0, fim_d = +b[j];
      const voltas = 10 * (2 + j) + ((fim_d - ini_d + 10) % 10);
      const pos = ini_d + voltas * k, base = Math.floor(pos), frac = pos - base;
      const cx = x0 + j * larg;
      c.save();
      c.beginPath();
      c.rect(cx - larg / 2, y - tam * 0.56, larg, tam * 1.12);
      c.clip();
      c.fillStyle = o.cor || COR.laranja;
      if (o.brilho) { c.shadowColor = rgba(COR.laranja, 0.65); c.shadowBlur = 60; }
      const borrao = k < 1 ? Math.min(1, (1 - k) * 3) : 0;
      c.globalAlpha = 1 - borrao * 0.35;
      c.fillText(String(base % 10), cx, y - frac * tam * 1.1);
      c.fillText(String((base + 1) % 10), cx, y + (1 - frac) * tam * 1.1);
      c.restore();
    }
    c.restore();
    return larg * b.length;
  }

  function barraProgresso(x, y, w, p, rotulo) {
    c.save();
    c.beginPath(); c.roundRect(x, y, w, 14, 7);
    c.fillStyle = 'rgba(255,255,255,.1)';
    c.fill();
    if (p > 0) {
      c.beginPath(); c.roundRect(x, y, Math.max(14, w * p), 14, 7);
      const g = c.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, COR.laranjaEscuro); g.addColorStop(1, COR.pessego);
      c.fillStyle = g;
      c.shadowColor = COR.laranja; c.shadowBlur = 24;
      c.fill();
    }
    c.shadowBlur = 0;
    fonte({ tam: 30, peso: 700, mono: true, espaco: 4 });
    c.textBaseline = 'alphabetic';
    c.textAlign = 'left';
    c.fillStyle = COR.apagado;
    c.fillText(rotulo, x, y - 22);
    c.textAlign = 'right';
    c.fillStyle = COR.laranja;
    c.fillText(Math.round(p * 100) + '%', x + w, y - 22);
    c.restore();
  }

  // fatias deslocadas na horizontal: transição de "falha" que esconde o corte
  function falha(t, t0, dur = 0.22) {
    const k = faixa(t, t0, t0 + dur);
    if (k <= 0 || k >= 1) return;
    const r = semente(5 + Math.floor(t * 60)), forca = Math.sin(k * Math.PI);
    const img = c.getImageData(0, 0, 1080, 1920);
    for (let i = 0; i < 14; i++) {
      const y = Math.floor(r() * 1900), h = 10 + Math.floor(r() * 90), dx = Math.floor((r() - 0.5) * 220 * forca);
      c.putImageData(img, dx, 0, 0, y, 1080, h);
    }
    c.fillStyle = rgba(COR.laranja, 0.12 * forca);
    c.fillRect(0, 0, 1080, 1920);
  }

  Object.assign(V, { impulso, camera, flash, bater, particulas, rolar, barraProgresso, falha });
})();
/*! RNCWEB */

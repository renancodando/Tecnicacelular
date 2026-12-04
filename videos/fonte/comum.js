(() => {
  'use strict';

  const L = 1080, A = 1920;
  const tela = document.querySelector('canvas');
  tela.width = L; tela.height = A;
  const c = tela.getContext('2d');

  const COR = {
    fundo: '#0c0d10',
    laranja: '#ff6b2c',
    laranjaEscuro: '#c2461a',
    pessego: '#ffc9a3',
    texto: '#f5f3ef',
    apagado: 'rgba(245,243,239,.58)',
    verde: '#38e08a',
    amarelo: '#ffc23a',
    vermelho: '#ff4040'
  };

  const limitar = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const faixa = (t, a, b) => limitar((t - a) / (b - a));
  const suave = x => x * x * (3 - 2 * x);
  const saida = x => 1 - Math.pow(1 - x, 3);
  const voltar = x => { const k = 1.9; return 1 + (k + 1) * Math.pow(x - 1, 3) + k * Math.pow(x - 1, 2); };
  const mix = (a, b, t) => a + (b - a) * t;
  const semente = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  function rgba(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  function misturarCor(h1, h2, t) {
    const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16);
    const canal = s => Math.round(mix((a >> s) & 255, (b >> s) & 255, t));
    return 'rgb(' + canal(16) + ',' + canal(8) + ',' + canal(0) + ')';
  }

  const ret = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

  function fonte(o = {}) {
    const tam = o.tam || 120;
    c.font = (o.peso || 800) + ' ' + tam + 'px ' + (o.mono ? '"JetBrains Mono"' : '"Inter Display"');
    c.letterSpacing = (o.espaco != null ? o.espaco : -0.025 * tam) + 'px';
  }

  const grao = document.createElement('canvas');
  grao.width = grao.height = 256;
  (() => {
    const g = grao.getContext('2d'), img = g.createImageData(256, 256), r = semente(99);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = r() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  })();
  const padraoGrao = c.createPattern(grao, 'repeat');

  function fundo(t, tom = COR.laranja) {
    c.fillStyle = COR.fundo;
    c.fillRect(0, 0, L, A);

    const luz = (x, y, r, cor, a) => {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, rgba(cor, a));
      g.addColorStop(1, rgba(cor, 0));
      c.fillStyle = g;
      c.fillRect(0, 0, L, A);
    };
    luz(540 + Math.sin(t * 0.55) * 260, 760 + Math.cos(t * 0.4) * 300, 980, tom, 0.2);
    luz(540 - Math.sin(t * 0.33) * 300, 1500 + Math.sin(t * 0.5) * 160, 760, '#3b4bff', 0.07);

    const passo = 60, desloca = (t * 14) % passo;
    c.fillStyle = 'rgba(255,255,255,.055)';
    for (let y = -passo; y < A + passo; y += passo)
      for (let x = passo / 2; x < L; x += passo) c.fillRect(x - 1.5, y + desloca - 1.5, 3, 3);

    const v = c.createRadialGradient(540, 960, 500, 540, 960, 1250);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,.72)');
    c.fillStyle = v;
    c.fillRect(0, 0, L, A);
  }

  // grão por cima de tudo, senão o degradê do fundo vira escadinha no encode do Instagram
  function granular(t) {
    const q = Math.floor(t * 30);
    c.save();
    c.globalAlpha = 0.05;
    c.globalCompositeOperation = 'overlay';
    c.translate((q * 73) % 256, (q * 151) % 256);
    c.fillStyle = padraoGrao;
    c.fillRect(-256, -256, L + 512, A + 512);
    c.restore();
  }

  function linha(s, x, y, t, ini, fim, o = {}) {
    const tam = o.tam || 120;
    const e = saida(faixa(t, ini, ini + (o.dur || 0.55)));
    const f = fim == null ? 0 : suave(faixa(t, fim, fim + 0.35));
    if (e <= 0 || f >= 1) return;
    c.save();
    fonte(o);
    const alinhar = o.alinhar || 'center';
    c.textAlign = alinhar;
    c.textBaseline = 'alphabetic';
    const w = c.measureText(s).width;
    const x0 = alinhar === 'center' ? x - w / 2 : alinhar === 'left' ? x : x - w;
    c.beginPath();
    c.rect(x0 - 60, y - tam * 1.08, w + 120, tam * 1.42);
    c.clip();
    c.globalAlpha = (o.alfa != null ? o.alfa : 1) * (1 - f);
    c.fillStyle = o.cor || COR.texto;
    if (o.brilho) { c.shadowColor = rgba(o.brilho, 0.55); c.shadowBlur = 40; }
    c.fillText(s, x, y + (1 - e) * tam * 1.2 - f * tam * 0.7);
    c.restore();
  }

  function celular(w, h, conteudo, o = {}) {
    const r = w * 0.155, x = -w / 2, y = -h / 2;
    c.save();
    c.shadowColor = 'rgba(0,0,0,.65)';
    c.shadowBlur = 90;
    c.shadowOffsetY = 46;
    ret(x, y, w, h, r);
    c.fillStyle = '#16171b';
    c.fill();
    c.restore();

    const aro = c.createLinearGradient(x, y, x + w, y + h);
    aro.addColorStop(0, '#3f4047');
    aro.addColorStop(0.28, '#a3a4ad');
    aro.addColorStop(0.52, '#2a2b30');
    aro.addColorStop(0.8, '#8a8b94');
    aro.addColorStop(1, '#34353b');
    const e = w * 0.02;
    c.lineWidth = e;
    c.strokeStyle = aro;
    ret(x + e / 2, y + e / 2, w - e, h - e, r - e / 2);
    c.stroke();

    c.fillStyle = '#55565e';
    ret(x + w - e * 0.4, y + h * 0.27, e, h * 0.11, 3); c.fill();
    ret(x - e * 0.6, y + h * 0.2, e, h * 0.06, 3); c.fill();
    ret(x - e * 0.6, y + h * 0.29, e, h * 0.06, 3); c.fill();

    const b = w * 0.045, sx = x + b, sy = y + b, sw = w - 2 * b, sh = h - 2 * b;
    c.save();
    ret(sx, sy, sw, sh, r - b);
    c.clip();
    conteudo(sx, sy, sw, sh);
    const reflexo = c.createLinearGradient(sx, sy, sx + sw, sy + sh * 0.7);
    reflexo.addColorStop(0, 'rgba(255,255,255,.11)');
    reflexo.addColorStop(0.42, 'rgba(255,255,255,0)');
    c.fillStyle = reflexo;
    c.fillRect(sx, sy, sw, sh);
    c.restore();

    if (!o.semIlha) {
      ret(-w * 0.16, sy + sh * 0.02, w * 0.32, w * 0.088, w * 0.044);
      c.fillStyle = '#000';
      c.fill();
    }
    return { sx, sy, sw, sh };
  }

  function papelParede(sx, sy, sw, sh, t, o = {}) {
    const g = c.createLinearGradient(sx, sy, sx, sy + sh);
    g.addColorStop(0, '#120c22');
    g.addColorStop(0.55, '#3a1626');
    g.addColorStop(1, '#ff6b2c');
    c.fillStyle = g;
    c.fillRect(sx, sy, sw, sh);
    c.save();
    c.lineCap = 'round';
    for (let k = 0; k < 7; k++) {
      c.beginPath();
      for (let i = 0; i <= 40; i++) {
        const px = sx + (sw * i) / 40;
        const py = sy + sh * (0.5 + k * 0.055) + Math.sin(i * 0.32 + t * 1.3 + k * 0.7) * sh * 0.035 + Math.sin(i * 0.11 - t * 0.6) * sh * 0.03;
        i ? c.lineTo(px, py) : c.moveTo(px, py);
      }
      c.strokeStyle = k % 3 === 0 ? 'rgba(255,214,180,.75)' : 'rgba(255,140,80,.35)';
      c.lineWidth = sw * (k % 3 === 0 ? 0.008 : 0.005);
      c.stroke();
    }
    c.restore();
    if (o.relogio !== false) {
      c.fillStyle = 'rgba(255,255,255,.95)';
      c.textAlign = 'center';
      fonte({ tam: sw * 0.24, peso: 300, espaco: -sw * 0.004 });
      c.fillText('10:30', sx + sw / 2, sy + sh * 0.25);
    }
  }

  function chip(texto, cx, cy, o = {}) {
    c.save();
    fonte({ tam: o.tam || 40, peso: o.peso || 600, mono: o.mono, espaco: o.espaco });
    const w = c.measureText(texto).width + (o.icone ? 150 : 96), h = (o.tam || 40) * 2.2;
    const x = o.alinhar === 'left' ? cx : cx - w / 2;
    ret(x, cy - h / 2, w, h, h / 2);
    c.fillStyle = o.fundo || 'rgba(255,255,255,.07)';
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = o.borda || 'rgba(255,255,255,.14)';
    c.stroke();
    c.fillStyle = o.cor || COR.texto;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    const tx = x + (o.icone ? 112 : 48);
    c.fillText(texto, tx, cy + 2);
    if (o.icone) o.icone(x + 62, cy);
    c.restore();
    return w;
  }

  function marca(cx, y, alfa = 1, sub = 'ASSISTÊNCIA TÉCNICA') {
    c.save();
    c.globalAlpha = alfa;
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    fonte({ tam: 64, peso: 800, espaco: 10 });
    c.fillStyle = COR.texto;
    c.fillText('RNCWEB', cx + 5, y);
    c.fillStyle = COR.laranja;
    c.beginPath();
    c.arc(cx + c.measureText('RNCWEB').width / 2 + 22, y - 8, 9, 0, Math.PI * 2);
    c.fill();
    fonte({ tam: 26, peso: 500, mono: true, espaco: 7 });
    c.fillStyle = COR.apagado;
    c.fillText(sub, cx + 3, y + 52);
    c.restore();
  }

  function check(cx, cy, r, cor, p = 1) {
    c.save();
    c.lineWidth = r * 0.22;
    c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = cor;
    c.beginPath();
    const pts = [[-0.45, 0.02], [-0.12, 0.34], [0.5, -0.32]];
    const total = 1.0;
    c.moveTo(cx + pts[0][0] * r, cy + pts[0][1] * r);
    const a = Math.min(1, p / 0.4), b = limitar((p - 0.4) / 0.6);
    c.lineTo(cx + mix(pts[0][0], pts[1][0], a) * r, cy + mix(pts[0][1], pts[1][1], a) * r);
    if (b > 0) c.lineTo(cx + mix(pts[1][0], pts[2][0], b) * r, cy + mix(pts[1][1], pts[2][1], b) * r);
    c.stroke();
    c.restore();
    return total;
  }

  const fontes = ['800 100px "Inter Display"', '700 100px "Inter Display"', '600 100px "Inter Display"', '500 100px "Inter Display"', '300 100px "Inter Display"', '500 100px "JetBrains Mono"', '700 100px "JetBrains Mono"'];
  const pronto = Promise.all(fontes.map(f => document.fonts.load(f)));

  window.V = { L, A, c, COR, limitar, faixa, suave, saida, voltar, mix, semente, rgba, misturarCor, ret, fonte, fundo, granular, linha, celular, papelParede, chip, marca, check, pronto };
})();
/*! RNCWEB */

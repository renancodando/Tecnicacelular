(function (janela, documento) {
  'use strict';
  const R = janela.RNCWEB || (janela.RNCWEB = {});
  const motor = R.motor, M = motor.M, G = motor.G, Geo = motor.Geo;
  const iphone = R.iphone = { pronto: false, ancoras: {} };

  const CORPO = { l: 78.1, a: 160.8, p: 7.65, r: 11.6 };
  const VIDRO = { l: 76.4, a: 159.1, p: 1.9, r: 10.8 };
  const TELA = [2.4, 8.9, 26.8, 5.3];
  const PAREDE = 1.4, FUNDO = 1.0;
  const BATERIA = { l: 62, a: 98, p: 3.8, r: 3.2 };
  const PLACA = { l: 70, a: 148, p: 1.2, r: 7 };
  const MODULO = { l: 40, a: 44, p: 1.2, r: 4 };
  const SOC = [-6, -14];
  const LENTES = [[-8.6, 9.2], [-8.6, -9.2], [9.6, 0]];

  const POS = {
    carcaca: [0, 0, 0],
    placa: [0, 0, -CORPO.p / 2 + FUNDO + PLACA.p / 2],
    bateria: [0, -15, -CORPO.p / 2 + FUNDO + PLACA.p + BATERIA.p / 2],
    cameras: [16, 56, -CORPO.p / 2 + FUNDO + PLACA.p + MODULO.p / 2],
    vidro1: [0, 0, 1.6],
    vidro2: [0, 0, 0.4],
    tela: [0, 0, CORPO.p / 2 + 0.05 - VIDRO.p / 2]
  };

  const EXPLOSAO = {
    abertura: {
      placa: [-5, -6, 22], vidro2: [-20, 16, 35], bateria: [-3, 22, 43], cameras: [22, -46, 52],
      vidro1: [-16, 8, 70], tela: [-12, -4, 90, 0.24, 0, -0.38]
    },
    desmontagem: {
      placa: [0, 0, 25], vidro2: [0, 0, 36], bateria: [0, 2, 50], cameras: [-10, -44, 67],
      vidro1: [0, 0, 80], tela: [-4, -2, 106, 0.22, 0, -0.3]
    }
  };

  const limitar = (v, a, b) => (v < a ? a : v > b ? b : v);
  const faixa = (v, a, b) => limitar((v - a) / (b - a), 0, 1);
  const suave = t => t * t * (3 - 2 * t);
  const misturar = (a, b, t) => a + (b - a) * t;

  let semente = 1;
  const acaso = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
  const entre = (a, b) => a + (b - a) * acaso();
  const rgba = (c, k, a) => 'rgba(' + c.map(v => Math.round(limitar(v * (k == null ? 1 : k), 0, 1) * 255)).join(',') + ',' + (a == null ? 1 : a) + ')';

  let tema, Q = 1, gl;
  const tx = {}, malhas = {}, mats = {};

  function folha(w, h, l, a) {
    const f = motor.tela2d(Math.round(w * Q), Math.round(h * Q));
    f.x.setTransform(f.c.width / l, 0, 0, f.c.height / a, f.c.width / 2, f.c.height / 2);
    f.k = f.c.width / l; f.l = l; f.a = a;
    return f;
  }

  function arred(x, e, t, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    x.beginPath(); x.moveTo(e + r, t);
    x.arcTo(e + w, t, e + w, t + h, r); x.arcTo(e + w, t + h, e, t + h, r);
    x.arcTo(e, t + h, e, t, r); x.arcTo(e, t, e + w, t, r); x.closePath();
  }

  function brilhar(x, cor, raio) { x.shadowColor = cor; x.shadowBlur = raio * Q; }

  function pintarPlaca(f, o) {
    const x = f.x, l = f.l, a = f.a, base = tema.placa, area = l * a, dens = o.dens || 1;
    const g = x.createLinearGradient(-l / 2, -a / 2, l / 2, a / 2);
    g.addColorStop(0, rgba(base, 1.7)); g.addColorStop(0.5, rgba(base, 1.1)); g.addColorStop(1, rgba(base, 0.75));
    x.fillStyle = g; x.fillRect(-l / 2, -a / 2, l, a);
    for (let i = area * 0.22 * dens; i-- > 0;) {
      x.fillStyle = 'rgba(255,236,210,' + entre(0.012, 0.05).toFixed(3) + ')';
      x.fillRect(entre(-l / 2, l / 2), entre(-a / 2, a / 2), entre(0.08, 0.4), entre(0.08, 0.4));
    }
    x.lineCap = 'round'; x.lineJoin = 'round';
    const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1], [0.7071, 0.7071], [-0.7071, 0.7071], [0.7071, -0.7071], [-0.7071, -0.7071]];
    for (let i = area * 0.05 * dens; i-- > 0;) {
      let px = entre(-l / 2, l / 2), py = entre(-a / 2, a / 2), d = Math.floor(acaso() * 4);
      x.beginPath(); x.moveTo(px, py);
      for (let s = 0; s < 3; s++) {
        const v = dirs[d], c = entre(1.5, 9);
        px += v[0] * c; py += v[1] * c; x.lineTo(px, py);
        d = s % 2 ? Math.floor(acaso() * 4) : 4 + Math.floor(acaso() * 4);
      }
      x.strokeStyle = 'rgba(190,140,80,' + entre(0.16, 0.48).toFixed(2) + ')'; x.lineWidth = entre(0.1, 0.3); x.stroke();
      x.beginPath(); x.arc(px, py, 0.32, 0, 6.2832); x.strokeStyle = 'rgba(214,170,110,.5)'; x.lineWidth = 0.12; x.stroke();
    }
    for (let i = area * 0.012 * dens; i-- > 0;) {
      const px = entre(-l / 2 + 2, l / 2 - 2), py = entre(-a / 2 + 2, a / 2 - 2), n = 2 + Math.floor(acaso() * 8), h = acaso() < 0.5;
      x.fillStyle = 'rgba(205,160,100,.5)';
      for (let k = 0; k < n; k++) x.fillRect(px + (h ? k * 0.7 : 0), py + (h ? 0 : k * 0.7), h ? 0.35 : 0.9, h ? 0.9 : 0.35);
    }
    x.lineWidth = 0.1; x.strokeStyle = 'rgba(240,232,220,.2)'; x.fillStyle = 'rgba(240,232,220,.3)';
    x.font = '600 1.1px Outfit, Arial, sans-serif';
    for (let i = area * 0.004 * dens; i-- > 0;) {
      const px = entre(-l / 2 + 3, l / 2 - 8), py = entre(-a / 2 + 3, a / 2 - 3);
      x.strokeRect(px, py, entre(2, 7), entre(1.5, 5));
      x.fillText(['C', 'R', 'U', 'L', 'J', 'FL'][Math.floor(acaso() * 6)] + Math.floor(entre(100, 4999)), px, py - 0.4);
    }
    if (o.soc) {
      const [cx, cy, s] = o.soc;
      brilhar(x, 'rgba(255,170,70,.9)', 6);
      x.strokeStyle = 'rgb(255,192,104)';
      for (let i = 0; i < (o.raios || 40); i++) {
        const lado = i % 4, t = entre(-0.42, 0.42) * s, n = lado < 2 ? 1 : -1;
        let px = cx + (lado % 2 ? t : n * s / 2), py = cy + (lado % 2 ? n * s / 2 : t);
        const dx = lado % 2 ? 0 : n, dy = lado % 2 ? n : 0;
        x.beginPath(); x.moveTo(px, py);
        let c = entre(1, 5); px += dx * c; py += dy * c; x.lineTo(px, py);
        const g2 = acaso() < 0.5 ? 1 : -1; c = entre(1, 4);
        px += (dx || g2) * c; py += (dy || g2) * c; x.lineTo(px, py);
        c = entre(2, o.alcance || 12); px += dx * c; py += dy * c; x.lineTo(px, py);
        x.lineWidth = entre(0.14, 0.26); x.globalAlpha = entre(0.55, 1); x.stroke();
        x.beginPath(); x.arc(px, py, 0.4, 0, 6.2832); x.fill();
      }
      x.globalAlpha = 1; x.shadowBlur = 0;
    }
    x.strokeStyle = 'rgba(214,166,104,.85)'; x.lineWidth = 0.7;
    arred(x, -l / 2 + 0.35, -a / 2 + 0.35, l - 0.7, a - 0.7, o.r || 4); x.stroke();
    (o.furos || []).forEach(p => {
      x.beginPath(); x.arc(p[0], p[1], 1.6, 0, 6.2832); x.fillStyle = 'rgba(216,170,110,.9)'; x.fill();
      x.beginPath(); x.arc(p[0], p[1], 0.9, 0, 6.2832); x.fillStyle = '#050403'; x.fill();
    });
  }

  function pintarBateria(f) {
    const x = f.x, l = f.l, a = f.a, c = tema.bateria;
    const g = x.createLinearGradient(-l / 2, -a / 2, l / 2, a / 2);
    g.addColorStop(0, rgba(c, 1.16)); g.addColorStop(0.45, rgba(c, 1)); g.addColorStop(1, rgba(c, 0.74));
    x.fillStyle = g; x.fillRect(-l / 2, -a / 2, l, a);
    for (let i = 700; i-- > 0;) {
      x.fillStyle = (acaso() < 0.5 ? 'rgba(255,250,240,' : 'rgba(60,45,30,') + entre(0.02, 0.06).toFixed(3) + ')';
      x.fillRect(-l / 2, entre(-a / 2, a / 2), l, entre(0.05, 0.22));
    }
    x.strokeStyle = 'rgba(255,248,235,.32)'; x.lineWidth = 0.3;
    arred(x, -l / 2 + 2.2, -a / 2 + 2.2, l - 4.4, a - 4.4, 2); x.stroke();
    const s = Math.min(l, a) * 0.2;
    const raio = [[0.2, -1], [-0.46, 0.1], [0.02, 0.1], [-0.22, 1], [0.48, -0.13], [0.02, -0.13]];
    const caminho = () => { x.beginPath(); raio.forEach((p, i) => (i ? x.lineTo : x.moveTo).call(x, p[0] * s, p[1] * s * 1.6)); x.closePath(); };
    x.lineJoin = 'round';
    caminho(); x.fillStyle = rgba(c, 0.62); x.fill();
    brilhar(x, 'rgba(255,160,60,1)', 22);
    x.strokeStyle = 'rgb(255,196,108)'; x.lineWidth = 0.85; caminho(); x.stroke(); x.stroke();
    x.shadowBlur = 0; x.lineWidth = 0.35; x.strokeStyle = 'rgb(255,236,190)'; caminho(); x.stroke();
    x.fillStyle = rgba(c, 0.55); x.textAlign = 'center';
    x.font = '500 2px Outfit, Arial, sans-serif';
    x.fillText('Li-ion  4352 mAh  ·  3,85 V  ·  16,75 Wh', 0, a / 2 - 7);
    x.font = '500 1.6px Outfit, Arial, sans-serif';
    x.fillText('RNCWEB · CÉLULA CERTIFICADA', 0, a / 2 - 4.4);
  }

  function pintarInterior(f) {
    const x = f.x, l = f.l, a = f.a;
    const g = x.createRadialGradient(0, -10, 10, 0, 0, a * 0.6);
    g.addColorStop(0, '#2a2622'); g.addColorStop(1, '#0d0c0b');
    x.fillStyle = g; x.fillRect(-l / 2, -a / 2, l, a);
    x.fillStyle = 'rgba(255,255,255,.035)'; arred(x, -33, -64, 66, 100, 4); x.fill();
    x.strokeStyle = 'rgba(255,240,220,.12)'; x.lineWidth = 0.3; x.stroke();
    for (let i = 0; i < 18; i++) {
      const a0 = i / 18 * 6.2832 + 0.04, a1 = a0 + 6.2832 / 18 - 0.08;
      x.beginPath(); x.arc(0, -4, 24, a0, a1); x.arc(0, -4, 20, a1, a0, true); x.closePath();
      const gm = x.createLinearGradient(-24, -28, 24, 20);
      gm.addColorStop(0, '#5b5650'); gm.addColorStop(1, '#22201e');
      x.fillStyle = gm; x.fill();
    }
    for (let r = 4; r < 16; r += 0.9) { x.beginPath(); x.arc(0, -4, r, 0, 6.2832); x.strokeStyle = 'rgba(190,120,70,' + (0.3 + (r % 2) * 0.1).toFixed(2) + ')'; x.lineWidth = 0.42; x.stroke(); }
    const gt = x.createLinearGradient(0, 58, 0, 70);
    gt.addColorStop(0, '#4a4642'); gt.addColorStop(1, '#1c1a18');
    x.fillStyle = gt; arred(x, -30, 58, 34, 12, 1.5); x.fill();
    x.fillStyle = '#121110'; arred(x, 10, 60, 24, 10, 1.5); x.fill();
    x.fillStyle = 'rgba(255,255,255,.12)';
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(12.5 + i * 2.4, 62 + j * 2.2, 0.45, 0, 6.2832); x.fill(); }
    [[-34, -74], [34, -74], [-34, 74], [34, 74], [-34, 0], [34, 0], [0, -74], [-20, 52], [20, 52]].forEach(p => {
      x.beginPath(); x.arc(p[0], p[1], 1.5, 0, 6.2832); x.fillStyle = 'rgba(214,168,108,.85)'; x.fill();
      x.beginPath(); x.arc(p[0], p[1], 0.7, 0, 6.2832); x.fillStyle = '#0a0908'; x.fill();
    });
    x.fillStyle = 'rgba(240,235,225,.06)';
    [[-28, -60, 4, 90], [24, -60, 4, 90]].forEach(r => x.fillRect(r[0], r[1], r[2], r[3]));
    x.fillStyle = 'rgba(214,166,104,.5)';
    [[-6, -74, 12, 3], [-20, 38, 8, 2.4], [14, 38, 8, 2.4]].forEach(r => x.fillRect(r[0], r[1], r[2], r[3]));
  }

  function pintarChip(f) {
    const x = f.x, l = f.l;
    x.fillStyle = '#000'; x.fillRect(-l / 2, -l / 2, l, l);
    x.lineJoin = 'round';
    brilhar(x, 'rgba(255,165,70,1)', 26);
    x.strokeStyle = 'rgb(255,196,112)'; x.lineWidth = 0.8;
    arred(x, -l / 2 + 2.5, -l / 2 + 2.5, l - 5, l - 5, 2.4); x.stroke(); x.stroke();
    x.shadowBlur = 8 * Q; x.lineWidth = 0.25; x.strokeStyle = 'rgba(255,210,150,.7)';
    arred(x, -l / 2 + 4.4, -l / 2 + 4.4, l - 8.8, l - 8.8, 1.6); x.stroke();
    brilhar(x, 'rgba(255,170,80,1)', 10);
    x.strokeStyle = 'rgb(255,206,140)'; x.lineWidth = 0.35;
    const c = l * 0.11;
    x.strokeRect(-c, -l * 0.22 - c, c * 2, c * 2);
    for (let k = -2; k <= 2; k++) {
      const p = k * c * 0.38;
      x.beginPath();
      x.moveTo(p, -l * 0.22 - c); x.lineTo(p, -l * 0.22 - c - 1);
      x.moveTo(p, -l * 0.22 + c); x.lineTo(p, -l * 0.22 + c + 1);
      x.moveTo(-c, -l * 0.22 + p); x.lineTo(-c - 1, -l * 0.22 + p);
      x.moveTo(c, -l * 0.22 + p); x.lineTo(c + 1, -l * 0.22 + p);
      x.stroke();
    }
    x.fillStyle = 'rgb(255,214,160)'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '600 2.5px Outfit, Arial, sans-serif';
    x.fillText('CORE', 0, l * 0.06);
    x.fillText('DE DIAGNÓSTICO', 0, l * 0.06 + 3.4);
    x.fillText('RNCWEB', 0, l * 0.06 + 6.8);
    x.shadowBlur = 0;
  }

  function pintarBase(f) {
    const x = f.x, l = f.l;
    const g = x.createRadialGradient(0, 0, 2, 0, 0, l * 0.7);
    g.addColorStop(0, '#1d1a17'); g.addColorStop(1, '#070605');
    x.fillStyle = g; x.fillRect(-l / 2, -l / 2, l, l);
    brilhar(x, 'rgba(255,160,60,1)', 24);
    x.strokeStyle = 'rgb(255,190,104)'; x.lineWidth = 0.7;
    x.beginPath(); x.arc(0, 0, l * 0.3, 0.3, 5.2); x.stroke(); x.stroke();
    x.shadowBlur = 6 * Q; x.lineWidth = 0.22; x.strokeStyle = 'rgba(255,214,160,.55)';
    x.beginPath(); x.arc(0, 0, l * 0.36, 0, 6.2832); x.stroke();
    x.beginPath(); x.arc(0, 0, l * 0.22, 0, 6.2832); x.stroke();
    x.shadowBlur = 0;
    x.strokeStyle = 'rgba(255,220,170,.25)'; x.lineWidth = 0.15;
    for (let i = 0; i < 48; i++) {
      const t = i / 48 * 6.2832;
      x.beginPath(); x.moveTo(Math.cos(t) * l * 0.37, Math.sin(t) * l * 0.37); x.lineTo(Math.cos(t) * l * 0.39, Math.sin(t) * l * 0.39); x.stroke();
    }
    x.strokeStyle = 'rgba(214,166,104,.8)'; x.lineWidth = 0.5;
    arred(x, -l / 2 + 1.2, -l / 2 + 1.2, l - 2.4, l - 2.4, 7); x.stroke();
  }

  function caminhoSimbolo(e) {
    const n = e.tagName.toLowerCase(), A = k => parseFloat(e.getAttribute(k)) || 0, p = new Path2D();
    if (n === 'path') return new Path2D(e.getAttribute('d'));
    if (n === 'circle') { p.arc(A('cx'), A('cy'), A('r'), 0, 6.2832); return p; }
    if (n === 'rect') {
      const x = A('x'), y = A('y'), w = A('width'), h = A('height'), r = Math.min(A('rx'), w / 2, h / 2);
      p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r);
      p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); return p;
    }
    if (n === 'line') { p.moveTo(A('x1'), A('y1')); p.lineTo(A('x2'), A('y2')); return p; }
    if (n === 'polyline' || n === 'polygon') {
      const v = (e.getAttribute('points') || '').trim().split(/[\s,]+/).map(parseFloat);
      for (let i = 0; i + 1 < v.length; i += 2) (i ? p.lineTo : p.moveTo).call(p, v[i], v[i + 1]);
      if (n === 'polygon') p.closePath();
      return p;
    }
    return null;
  }

  function pintarIcone(f, id, texto) {
    const x = f.x, l = f.l;
    x.fillStyle = '#000'; x.fillRect(-l / 2, -l / 2, l, l);
    x.lineCap = 'round'; x.lineJoin = 'round';
    if (texto) {
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = '300 ' + (l * 0.42) + 'px Outfit, Arial, sans-serif';
      brilhar(x, 'rgba(255,160,60,1)', 18); x.fillStyle = 'rgb(255,200,120)';
      x.fillText(texto, 0, l * 0.02); x.fillText(texto, 0, l * 0.02);
      x.shadowBlur = 0; return;
    }
    const s = documento.getElementById(id);
    if (!s || !janela.Path2D) return;
    const tam = l * 0.66;
    x.save(); x.translate(-tam / 2, -tam / 2); x.scale(tam / 24, tam / 24);
    Array.prototype.forEach.call(s.children, e => {
      const p = caminhoSimbolo(e);
      if (!p) return;
      brilhar(x, 'rgba(255,170,80,.9)', 9); x.strokeStyle = 'rgb(240,196,140)'; x.lineWidth = 1.1;
      x.stroke(p);
      x.shadowBlur = 0; x.strokeStyle = 'rgba(255,244,226,.95)'; x.lineWidth = 0.45; x.stroke(p);
    });
    x.restore();
  }

  function pintarBrilho(f) {
    const x = f.x, l = f.l;
    const g = x.createRadialGradient(0, 0, 0, 0, 0, l / 2);
    g.addColorStop(0, 'rgba(255,240,215,1)'); g.addColorStop(0.12, 'rgba(255,196,120,.75)');
    g.addColorStop(0.4, 'rgba(200,120,50,.22)'); g.addColorStop(1, 'rgba(0,0,0,1)');
    x.fillStyle = '#000'; x.fillRect(-l / 2, -l / 2, l, l);
    x.fillStyle = g; x.fillRect(-l / 2, -l / 2, l, l);
  }

  function textura(nome, w, h, l, a, pintar) {
    semente = nome.length * 7919 + 17;
    const f = folha(w, h, l, a);
    pintar(f);
    if (tx[nome]) motor.atualizarTextura(tx[nome], f.c);
    else tx[nome] = motor.textura(f.c, { aniso: 4 });
  }

  function pintarTexturas() {
    textura('placa', 512, 1024, PLACA.l, PLACA.a, f => pintarPlaca(f, { soc: [SOC[0], -SOC[1], 19.5], raios: 44, alcance: 14, r: PLACA.r, furos: [[-31, -68], [31, -68], [-31, 68], [31, 68], [0, -70]] }));
    textura('modulo', 256, 256, MODULO.l, MODULO.a, f => pintarPlaca(f, { dens: 1.4, r: MODULO.r, furos: [[-17, -19], [17, 19]] }));
    textura('placaNucleo', 512, 512, 58, 58, f => pintarPlaca(f, { dens: 1.5, soc: [0, 0, 22], raios: 64, alcance: 10, r: 4 }));
    textura('bateria', 512, 1024, BATERIA.l, BATERIA.a, pintarBateria);
    textura('interior', 512, 1024, CORPO.l, CORPO.a, pintarInterior);
    textura('chip', 512, 512, 40, 40, pintarChip);
    textura('base', 512, 512, 66, 66, pintarBase);
    textura('brilho', 128, 128, 10, 10, pintarBrilho);
    ['i-prancheta', 'i-escudo', 'i-ferramentas', 'i-celular-check'].forEach((id, i) => textura('icone' + i, 256, 256, 10, 10, f => pintarIcone(f, id)));
    textura('codigo', 256, 256, 10, 10, f => pintarIcone(f, null, '</>'));
  }

  const cor = (c, m) => [c[0], c[1], c[2], m];
  const PRETO = [0.045, 0.043, 0.045, 0.25], GRAFITE = [0.15, 0.15, 0.16, 1], PRATA = [0.76, 0.75, 0.73, 1];
  const CERAMICA = [0.58, 0.47, 0.34, 0.15], CINZA = [0.32, 0.31, 0.3, 0.8];

  function bloco(g, o, x, y, z) { g.juntar(G.caixa(o), M.trans(x, y, z + o.p / 2)); }

  function componentes(g, l, a, z, reservas, d) {
    const OURO = cor(tema.metal, 1);
    const livre = (x, y, w, h) => reservas.every(r => Math.abs(x - r[0]) > (w + r[2]) / 2 + 0.35 || Math.abs(y - r[1]) > (h + r[3]) / 2 + 0.35);
    const por = (w, h, p, c, sc, b) => {
      for (let k = 0; k < 24; k++) {
        const x = entre(-l / 2 + w / 2 + 1.6, l / 2 - w / 2 - 1.6), y = entre(-a / 2 + h / 2 + 1.6, a / 2 - h / 2 - 1.6);
        if (!livre(x, y, w, h)) continue;
        reservas.push([x, y, w, h]);
        bloco(g, { l: w, a: h, p, r: Math.min(w, h) * 0.12, b: b || 0, sb: 1, sc: sc || 2, cor: c }, x, y, z);
        return [x, y];
      }
      return null;
    };
    for (let i = 0; i < d.conectores; i++) {
      const w = entre(5, 9), s = por(w, 2.4, 0.8, PRETO, 2, 0.1);
      if (!s) continue;
      const n = Math.round(w / 0.7);
      for (let k = 0; k < n; k++) for (const lado of [-1, 1]) {
        bloco(g, { l: 0.26, a: 0.7, p: 0.5, r: 0.05, sc: 1, cor: OURO }, s[0] - w / 2 + 0.5 + k * (w - 1) / (n - 1), s[1] + lado * 1.35, z);
      }
    }
    for (let i = 0; i < d.chips; i++) { const w = entre(2.2, 7.5); por(w, w * entre(0.6, 1.4), entre(0.5, 1), PRETO, 3, 0.12); }
    for (let i = 0; i < d.indutores; i++) por(entre(1.6, 2.6), entre(1.6, 2.6), entre(0.9, 1.3), CINZA, 2, 0.2);
    for (let i = 0; i < d.capacitores; i++) { const v = acaso() < 0.5; por(v ? 0.6 : 1.1, v ? 1.1 : 0.6, entre(0.35, 0.6), acaso() < 0.7 ? CERAMICA : GRAFITE, 1); }
    (d.parafusos || []).forEach(p => {
      bloco(g, { l: 2.6, a: 2.6, r: 1.3, p: 0.7, b: 0.2, sb: 2, sc: 4, cor: PRATA }, p[0], p[1], z);
      bloco(g, { l: 1.6, a: 0.3, r: 0.1, p: 0.75, sc: 1, cor: PRETO }, p[0], p[1], z);
    });
  }

  function lentes(aneis, vidros, x, y, z, d) {
    const OURO = cor(tema.metal, 1);
    bloco(aneis, { l: d + 1.4, a: d + 1.4, r: (d + 1.4) / 2, p: 0.5, b: 0.2, sb: 2, sc: 10, cor: GRAFITE }, x, y, z);
    bloco(aneis, { l: d, a: d, r: d / 2, p: 2.6, b: 0.75, sb: 3, sc: 10, cor: OURO }, x, y, z + 0.3);
    bloco(aneis, { l: d * 0.8, a: d * 0.8, r: d * 0.4, p: 2.75, b: 0.2, sb: 2, sc: 10, cor: [0.02, 0.02, 0.024, 0.4] }, x, y, z + 0.3);
    vidros.juntar(G.topo({ l: d * 0.7, a: d * 0.7, r: d * 0.35, p: 2.75, sc: 10 }), M.trans(x, y, z + 0.3 + 1.375));
  }

  function aroBrilho(l, r, w, p) { return G.casco({ l, a: l, p, r, b: 0, parede: w, fundo: p, semBase: true, sc: 6 }); }

  function construir() {
    tema = motor.tema;
    semente = 99;
    const m = g => motor.malha(g);
    const corpo = { l: CORPO.l, a: CORPO.a, p: CORPO.p, r: CORPO.r, sc: 10 };
    malhas.carcaca = m(G.casco(Object.assign({ b: 1.15, sb: 4, parede: PAREDE, fundo: FUNDO }, corpo)));
    malhas.piso = m(G.piso(Object.assign({ parede: PAREDE, fundo: FUNDO }, corpo)));
    const OURO = cor(tema.metal, 1), bt = new Geo();
    [[1, 30, 17], [-1, 52, 6], [-1, 36, 10], [-1, 22, 10]].forEach(b => bt.juntar(G.caixa({ l: 1.2, a: b[2], p: 3.2, r: 0.55, b: 0.45, sb: 2, sc: 3, cor: OURO }), M.trans(b[0] * (CORPO.l / 2 + 0.2), b[1], 0)));
    bt.juntar(G.caixa({ l: 0.5, a: 15, p: 2.4, r: 0.3, sc: 2, cor: [0.4, 0.33, 0.25, 1] }), M.trans(CORPO.l / 2 + 0.02, -18, 0));
    malhas.botoes = m(bt);

    const vid = { l: VIDRO.l, a: VIDRO.a, p: VIDRO.p, r: VIDRO.r, b: 0.5, sb: 3, sc: 10 };
    malhas.telaCorpo = m(G.caixa(Object.assign({ topo: false }, vid)));
    malhas.telaFrente = m(G.topo(Object.assign({ folga: 0.004 }, vid)));
    malhas.vidro = m(G.caixa({ l: 74, a: 156, p: 0.5, r: 9.6, b: 0.2, sb: 2, sc: 8 }));

    const bat = Object.assign({ b: 1.1, sb: 4, sc: 6 }, BATERIA);
    malhas.bateria = m(G.caixa(Object.assign({ topo: false }, bat)));
    malhas.bateriaFace = m(G.topo(bat));
    const fl = new Geo();
    bloco(fl, { l: 10, a: 9, p: 0.25, r: 1, sc: 2, cor: [0.55, 0.36, 0.16, 0.6] }, 22, BATERIA.a / 2 + 3.5, BATERIA.p / 2 - 0.6);
    bloco(fl, { l: 8, a: 4, p: 0.9, r: 0.6, sc: 2, cor: PRETO }, 22, BATERIA.a / 2 + 6.5, BATERIA.p / 2 - 0.6);
    malhas.bateriaFlex = m(fl);

    const pl = Object.assign({ b: 0.3, sb: 2, sc: 8 }, PLACA);
    malhas.placa = m(G.caixa(Object.assign({ topo: false }, pl)));
    malhas.placaFace = m(G.topo(pl));
    const zc = PLACA.p / 2, cp = new Geo();
    const blindagens = [[-20, 50, 20, 18, GRAFITE], [20, 46, 16, 22, PRATA], [21, -10, 14, 18, GRAFITE], [-24, -46, 14, 18, GRAFITE], [14, -56, 18, 12, PRATA]];
    blindagens.forEach(b => bloco(cp, { l: b[2], a: b[3], p: 0.9, r: 1.2, b: 0.3, sb: 2, sc: 3, cor: b[4] }, b[0], b[1], zc));
    bloco(cp, { l: 19.5, a: 19.5, p: 0.7, r: 1, b: 0.1, sb: 1, sc: 3, cor: PRETO }, SOC[0], SOC[1], zc);
    const res = blindagens.map(b => [b[0], b[1], b[2], b[3]]).concat([[SOC[0], SOC[1], 23, 23]]);
    componentes(cp, PLACA.l, PLACA.a, zc, res, { conectores: 6, chips: 34, indutores: 16, capacitores: 170, parafusos: [[-31, -68], [31, -68], [-31, 68], [31, 68], [0, -70]].map(p => [p[0], -p[1]]) });
    malhas.placaComp = m(cp);
    const so = new Geo();
    bloco(so, { l: 15, a: 15, p: 0.55, r: 0.9, b: 0.22, sb: 2, sc: 3 }, SOC[0], SOC[1], zc + 0.7);
    malhas.socTampa = m(so);
    malhas.socAro = m(new Geo().juntar(aroBrilho(20.6, 1.8, 0.5, 0.3), M.trans(SOC[0], SOC[1], zc + 0.85)));
    malhas.socLuz = m(new Geo().juntar(G.plano(52, 52), M.trans(SOC[0], SOC[1], zc + 1.6)));

    const mo = Object.assign({ b: 0.3, sb: 2, sc: 6 }, MODULO), zm = MODULO.p / 2;
    malhas.modulo = m(G.caixa(Object.assign({ topo: false }, mo)));
    malhas.moduloFace = m(G.topo(mo));
    const an = new Geo(), lv = new Geo();
    LENTES.forEach(p => lentes(an, lv, p[0], p[1], zm, 13.4));
    bloco(an, { l: 4.6, a: 4.6, r: 2.3, p: 0.9, b: 0.3, sb: 2, sc: 6, cor: [0.95, 0.86, 0.66, 0.1] }, 10.4, 15.2, zm);
    bloco(an, { l: 5, a: 5, r: 2.5, p: 0.8, b: 0.3, sb: 2, sc: 6, cor: [0.03, 0.03, 0.035, 0.5] }, 10.4, -15.2, zm);
    componentes(an, MODULO.l, MODULO.a, zm, LENTES.map(p => [p[0], p[1], 15, 15]).concat([[10.4, 15.2, 6, 6], [10.4, -15.2, 6, 6]]), { conectores: 1, chips: 5, indutores: 3, capacitores: 30 });
    malhas.moduloComp = m(an);
    malhas.lentes = m(lv);

    malhas.quadrado = m(G.caixa({ l: 62, a: 62, p: 0.6, r: 6, b: 0.25, sb: 2, sc: 6 }));
    malhas.chipVidro = m(G.caixa({ l: 40, a: 40, p: 1.2, r: 4, b: 0.4, sb: 2, sc: 6 }));
    malhas.chipFace = m(G.topo({ l: 40, a: 40, p: 1.25, r: 4, sc: 6, folga: 0.05 }));
    const pn = { l: 58, a: 58, p: 1.4, r: 4, b: 0.3, sb: 2, sc: 6 };
    malhas.placaN = m(G.caixa(Object.assign({ topo: false }, pn)));
    malhas.placaNFace = m(G.topo(pn));
    const cn = new Geo();
    bloco(cn, { l: 24, a: 24, p: 0.8, r: 1.4, b: 0.1, sb: 1, sc: 3, cor: PRETO }, 0, 0, 0.7);
    componentes(cn, 58, 58, 0.7, [[0, 0, 27, 27]], { conectores: 2, chips: 18, indutores: 10, capacitores: 90, parafusos: [[-25, -25], [25, 25]] });
    malhas.placaNComp = m(cn);
    malhas.socNTampa = m(new Geo().juntar(G.caixa({ l: 18, a: 18, p: 0.6, r: 1.2, b: 0.25, sb: 2, sc: 3 }), M.trans(0, 0, 1.8)));
    malhas.socNAro = m(new Geo().juntar(aroBrilho(25.5, 2, 0.5, 0.3), M.trans(0, 0, 1.6)));
    const bn = { l: 66, a: 66, p: 5, r: 9, b: 1.6, sb: 4, sc: 8 };
    malhas.baseN = m(G.caixa(Object.assign({ topo: false }, bn)));
    malhas.baseNFace = m(G.topo(bn));
    malhas.plano = m(G.plano(1, 1));

    const pd = { l: 52, a: 52, p: 9, r: 8, b: 2.2, sb: 4, sc: 8 };
    malhas.pedestal = m(G.caixa(pd));
    malhas.pedestalAro = m(new Geo().juntar(aroBrilho(49, 7, 0.55, 0.3), M.trans(0, 0, 4.5)));
    malhas.ladrilho = m(G.caixa({ l: 42, a: 42, p: 3.4, r: 7, b: 1.2, sb: 3, sc: 8 }));

    const cx = new Geo();
    cx.juntar(G.caixa({ l: 30, a: 11, p: 9, r: 5.5, b: 1.6, sb: 4, sc: 8, cor: OURO }));
    for (let k = 0; k < 7; k++) cx.juntar(G.caixa({ l: 0.5, a: 11.4, p: 7, r: 0.2, sc: 1, cor: cor(tema.metal.map(v => v * 0.7), 1) }), M.trans(-8 + k * 2.6, 0, 0));
    cx.juntar(G.caixa({ l: 22, a: 5.6, p: 0.4, r: 2.8, sc: 6, cor: [0.01, 0.01, 0.012, 0.2] }), M.trans(0, 0, 4.4));
    cx.juntar(G.caixa({ l: 15, a: 1.6, p: 0.45, r: 0.6, sc: 2, cor: [0.9, 0.7, 0.42, 1] }), M.trans(0, 0, 4.5));
    malhas.conector = m(cx);
    const cl = new Geo(), cv = new Geo();
    bloco(cl, { l: 46, a: 22, p: 4, r: 11, b: 1.4, sb: 3, sc: 10, cor: [0.05, 0.048, 0.046, 0.7] }, 0, 0, -2);
    [[-10.5, 0], [10.5, 0]].forEach(p => lentes(cl, cv, p[0], p[1], 2, 17));
    malhas.camCartao = m(cl); malhas.camCartaoVidro = m(cv);
    const fe = new Geo();
    fe.juntar(G.cilindro({ d: 5, p: 38, b: 1, sb: 2, sc: 8, cor: [0.1, 0.095, 0.09, 0.5] }), M.trans(0, 0, 24));
    fe.juntar(G.cilindro({ d: 2.6, p: 10, b: 0.4, sb: 2, sc: 8, cor: OURO }), M.trans(0, 0, 3.6));
    fe.juntar(G.cilindro({ d: 1, p: 4, b: 0.3, sb: 2, sc: 6, cor: PRATA }), M.trans(0, 0, -1.4));
    malhas.ferro = m(fe);
  }

  function materiais() {
    const t = tema, mat = motor.material, b = t.borda;
    const emis = k => [b[0] * k, b[1] * k, b[2] * k];
    mats.moldura = mat({ cor: t.metal, metal: 1, rug: 0.2, borda: 0.45, modo: 4, dim: [CORPO.l, CORPO.a, CORPO.p] });
    mats.piso = mat({ tex: tx.interior, metal: 0.4, rug: 0.38 });
    mats.comp = mat({ metal: 1, rug: 0.32, borda: 0.12 });
    mats.telaCorpo = mat({ cor: t.metal, metal: 1, rug: 0.24, borda: 0.5 });
    mats.telaFrente = mat({ modo: 1, dim: [VIDRO.l, VIDRO.a, VIDRO.p], tela: TELA });
    mats.vidro = mat({ modo: 3, alfa: 0.035, cor: [0.7, 0.68, 0.66], rug: 0.04, dim: [74, 156, 0.5], tela: [0, 9.6, 10, 0.5] });
    mats.bateria = mat({ cor: t.bateria, metal: 0.6, rug: 0.3, borda: 0.3 });
    mats.bateriaFace = mat({ tex: tx.bateria, metal: 0.55, rug: 0.34, emis: emis(1.8) });
    mats.placa = mat({ cor: t.placa, metal: 0.25, rug: 0.5, borda: 0.25 });
    mats.placaFace = mat({ tex: tx.placa, metal: 0.3, rug: 0.42, emis: emis(1.4) });
    mats.socTampa = mat({ cor: t.metal, metal: 1, rug: 0.18, borda: 0.9, emis: emis(0.1) });
    mats.socAro = mat({ cor: b, rug: 0.6, emis: emis(2.4) });
    mats.luz = mat({ modo: 5, tex: tx.brilho, emis: emis(1.1) });
    mats.modulo = mat({ cor: t.placa, metal: 0.25, rug: 0.5 });
    mats.moduloFace = mat({ tex: tx.modulo, metal: 0.3, rug: 0.45, emis: emis(1.2) });
    mats.lente = mat({ modo: 2 });
    mats.quadrado = mat({ modo: 3, alfa: 0.07, cor: [0.7, 0.68, 0.66], rug: 0.04, dim: [62, 62, 0.6], tela: [0, 6, 14, 0.6] });
    mats.chipVidro = mat({ modo: 3, alfa: 0.1, cor: [0.7, 0.68, 0.66], rug: 0.04, dim: [40, 40, 1.2], tela: [0, 4, 14, 0.6] });
    mats.chipFace = mat({ modo: 5, tex: tx.chip, emis: emis(1.4) });
    mats.holograma = mat({ modo: 5, emis: [1.5, 1.5, 1.5] });
    mats.placaNFace = mat({ tex: tx.placaNucleo, metal: 0.3, rug: 0.42, emis: emis(1.6) });
    mats.baseN = mat({ cor: [0.05, 0.046, 0.042], metal: 0.7, rug: 0.25, borda: 0.7 });
    mats.baseNFace = mat({ tex: tx.base, metal: 0.4, rug: 0.3, emis: emis(1.8) });
    mats.pedestal = mat({ cor: [0.07, 0.064, 0.058], metal: 0.75, rug: 0.24, borda: 0.85 });
    mats.ladrilho = mat({ modo: 3, alfa: 0.05, cor: [0.7, 0.68, 0.66], rug: 0.04, dim: [42, 42, 3.4], tela: [0, 7, 14, 0.55] });
    mats.icones = [0, 1, 2, 3].map(i => mat({ modo: 5, tex: tx['icone' + i], emis: emis(1.15) }));
    mats.codigo = mat({ modo: 5, tex: tx.codigo, emis: emis(1.5) });
    mats.metal = mat({ cor: t.metal, metal: 1, rug: 0.22, borda: 0.4 });
  }

  iphone.iniciar = function (leve) {
    if (!motor.gl) return false;
    gl = motor.gl; Q = leve ? 0.5 : 1;
    tema = motor.tema;
    pintarTexturas();
    construir();
    materiais();
    iphone.pronto = true;
    if (documento.fonts && documento.fonts.ready) documento.fonts.ready.then(() => {
      textura('chip', 512, 512, 40, 40, pintarChip);
      textura('codigo', 256, 256, 10, 10, f => pintarIcone(f, null, '</>'));
      textura('bateria', 512, 1024, BATERIA.l, BATERIA.a, pintarBateria);
    });
    return true;
  };

  iphone.atualizarTema = function () {
    if (!iphone.pronto) return;
    tema = motor.lerTema();
    pintarTexturas(); construir(); materiais();
  };

  const ZERO = [0, 0, 0, 0, 0, 0];
  const com = (mat, o) => Object.assign({}, mat, o);
  const item = (malha, m, mat) => ({ malha, m, mat });

  function camera(ret, olho, alvo, fov, t, papel) {
    return { ret, olho, P: motor.projecao(fov, ret, 20, 3000), V: M.olhar(olho, alvo, [0, 1, 0]), tempo: t, papel, luz: [-0.4, 0.8, 0.5] };
  }

  function preparar(ret) {
    if (!motor.recortar(ret, ret.folga || 0)) return false;
    gl.enable(gl.SCISSOR_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    return true;
  }

  function render(c, itens) {
    motor.usarPadrao(c);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true);
    const trans = [];
    for (const it of itens) {
      if (it.mat.alfa <= 0.001) continue;
      if (it.mat.modo === 3 || it.mat.modo === 5) trans.push(it);
      else motor.desenharMalha(it.malha, it.m, it.mat, it.mat.modo === 1 ? c.papel : null);
    }
    if (!trans.length) return;
    const V = c.V;
    trans.forEach(it => { it.z = V[2] * it.m[12] + V[6] * it.m[13] + V[10] * it.m[14] + V[14]; });
    trans.sort((a, b) => a.z - b.z);
    gl.depthMask(false);
    trans.forEach(it => motor.desenharMalha(it.malha, it.m, it.mat, null));
    gl.depthMask(true);
  }

  function celular(itens, B, ex, o) {
    const T = nome => {
      const e = ex[nome] || ZERO, p = POS[nome];
      return M.mul(B, M.mul(M.trans(p[0] + e[0], p[1] + e[1], p[2] + e[2]), M.rot(e[3] || 0, e[4] || 0, e[5] || 0)));
    };
    const mt = {};
    const mc = mt.carcaca = T('carcaca');
    itens.push(item(malhas.carcaca, mc, mats.moldura), item(malhas.piso, mc, mats.piso), item(malhas.botoes, mc, mats.comp));
    const mp = mt.placa = T('placa');
    itens.push(item(malhas.placa, mp, mats.placa), item(malhas.placaFace, mp, mats.placaFace), item(malhas.placaComp, mp, mats.comp),
      item(malhas.socTampa, mp, mats.socTampa), item(malhas.socAro, mp, mats.socAro), item(malhas.socLuz, mp, com(mats.luz, { alfa: o.luz })));
    const mb = mt.bateria = T('bateria');
    itens.push(item(malhas.bateria, mb, mats.bateria), item(malhas.bateriaFace, mb, mats.bateriaFace), item(malhas.bateriaFlex, mb, mats.comp));
    const mm = mt.cameras = T('cameras');
    itens.push(item(malhas.modulo, mm, mats.modulo), item(malhas.moduloFace, mm, mats.moduloFace), item(malhas.moduloComp, mm, mats.comp), item(malhas.lentes, mm, mats.lente));
    if (o.vidros > 0.002) {
      const v = com(mats.vidro, { alfa: mats.vidro.alfa * o.vidros, tela: [0, 9.6, 2.4, 0.42 * o.vidros] });
      itens.push(item(malhas.vidro, mt.vidro1 = T('vidro1'), v), item(malhas.vidro, mt.vidro2 = T('vidro2'), v));
    }
    const mtl = mt.tela = T('tela');
    itens.push(item(malhas.telaCorpo, mtl, mats.telaCorpo), item(malhas.telaFrente, mtl, com(mats.telaFrente, { ligada: o.ligada, brilho: o.brilho || 1.7 })));
    return mt;
  }

  function mistura(a, b, k) {
    const r = {};
    for (const n in POS) {
      const x = a[n] || ZERO, y = b[n] || ZERO;
      r[n] = x.map((v, i) => misturar(v, y[i] || 0, k));
    }
    return r;
  }

  function escalar(e, k, t) {
    const r = {};
    let i = 0;
    for (const n in e) {
      const v = e[n].slice();
      v[2] = v[2] * k + Math.sin(t * 0.9 + i * 1.7) * 1.3 * k;
      v[0] *= k; v[1] *= k; v[3] = (v[3] || 0) * k; v[4] = (v[4] || 0) * k; v[5] = (v[5] || 0) * k;
      r[n] = v; i++;
    }
    return r;
  }

  function projetar(PV, m, p) { const w = M.ponto(m, p[0], p[1], p[2]); return motor.paraTela(PV, w); }

  iphone.palco = function (ret, e) {
    if (!iphone.pronto || !preparar(ret)) return;
    const t = e.t, k1 = suave(faixa(e.p, 0.12, 0.42)), k2 = suave(faixa(e.p, 0.62, 0.9));
    const px = e.ponteiro ? e.ponteiro[0] : 0, py = e.ponteiro ? e.ponteiro[1] : 0;
    const ex = escalar(mistura(EXPLOSAO.abertura, EXPLOSAO.desmontagem, k1), 1 - k2, t);
    const yaw = misturar(-0.07, -0.5, k2) + px * 0.07, inc = misturar(0.18, 0.62, k2) + py * 0.04;
    const B = M.mul(M.trans(0, misturar(-4, 34, k2), 0), M.rot(-Math.PI / 2, yaw, 0));
    const d = 705, alvo = [2, misturar(44, 26, k2), misturar(-6, -6, k2)];
    const olho = [alvo[0], alvo[1] + Math.sin(inc) * d, alvo[2] + Math.cos(inc) * d];
    const c = camera(ret, olho, alvo, misturar(0.235, 0.3, k2), t, e.papel);
    const itens = [];
    const mt = celular(itens, B, ex, { vidros: (1 - k1) * (1 - k2), ligada: e.ligada == null ? 1 : e.ligada, luz: 1 - k2 * 0.6 });
    render(c, itens);
    const PV = M.mul(c.P, c.V), A = iphone.ancoras;
    A.tela = projetar(PV, mt.tela, [VIDRO.l / 2, 18, 0]);
    A.cameras = projetar(PV, mt.cameras, [LENTES[2][0] + 6.7, LENTES[2][1], 3]);
    A.bateria = projetar(PV, mt.bateria, [BATERIA.l / 2, 6, BATERIA.p / 2]);
    A.placa = projetar(PV, mt.placa, [PLACA.l / 2, -16, PLACA.p / 2]);
  };

  iphone.final = function (ret, e) {
    if (!iphone.pronto || !preparar(ret)) return;
    const t = e.t, a = suave(faixa(e.e, 0, 0.6)), b = suave(faixa(e.e, 0.3, 0.95));
    const px = e.ponteiro ? e.ponteiro[0] : 0, py = e.ponteiro ? e.ponteiro[1] : 0;
    const flut = Math.sin(t * 0.7) * 2.2 * b;
    const B = M.mul(M.trans(0, flut - (1 - a) * 60, 0), M.rot(-0.5 + py * 0.05, -0.48 + px * 0.08, -0.44));
    const ex = { tela: [0, 6 * (1 - b), 70 * (1 - b), 0.1 * (1 - b), 0, 0] };
    const c = camera(ret, [0, 0, 530], [0, 0, 0], 0.3, t, e.papel);
    const halo = M.mul(M.trans(26, 34, -90), M.esc(330));
    halo[5] *= 1.25;
    const itens = [item(malhas.plano, halo, com(mats.luz, { alfa: 0.55 * b }))];
    celular(itens, B, ex, { vidros: 0, ligada: faixa(e.e, 0.82, 1), luz: 0.4, brilho: 2.5 });
    render(c, itens);
  };

  iphone.nucleo = function (ret, e) {
    if (!iphone.pronto || !preparar(ret)) return;
    const t = e.t, s = 0.7 + 0.3 * suave(limitar(e.e, 0, 1)), px = e.ponteiro ? e.ponteiro[0] : 0;
    const B = M.rot(-Math.PI / 2, Math.PI / 4 + px * 0.08 + Math.sin(t * 0.25) * 0.04, 0);
    const N = (y, extra) => M.mul(B, M.mul(M.trans(0, 0, y + Math.sin(t * 0.8 + y * 0.05) * 0.9 * s), extra || M.novo()));
    const c = camera(ret, [0, 190, 250], [0, 38, 0], 0.48, t, null);
    const pulso = 0.85 + 0.15 * Math.sin(t * 2.2);
    const itens = [];
    const mb = N(0);
    itens.push(item(malhas.baseN, mb, mats.baseN), item(malhas.baseNFace, mb, mats.baseNFace));
    const mp = N(16 * s);
    itens.push(item(malhas.placaN, mp, mats.placa), item(malhas.placaNFace, mp, mats.placaNFace), item(malhas.placaNComp, mp, mats.comp),
      item(malhas.socNTampa, mp, mats.socTampa), item(malhas.socNAro, mp, com(mats.socAro, { emis: mats.socAro.emis.map(v => v * pulso) })),
      item(malhas.socLuz, M.mul(mp, M.trans(-SOC[0], -SOC[1], 0.4)), com(mats.luz, { alfa: 0.9 * pulso })));
    const mc = N(31 * s);
    itens.push(item(malhas.chipVidro, mc, mats.chipVidro), item(malhas.chipFace, mc, com(mats.chipFace, { alfa: pulso })));
    itens.push(item(malhas.quadrado, N(38 * s), mats.quadrado));
    const mt = N(62 * s);
    itens.push(item(malhas.quadrado, mt, mats.quadrado));
    if (e.papel) itens.push(item(malhas.plano, M.mul(mt, M.mul(M.trans(0, 0, 0.4), M.esc(56))), com(mats.holograma, { tex: e.papel, alfa: 1 })));
    render(c, itens);
  };

  const CARTOES = [
    (it, t) => {
      for (let k = 0; k < 3; k++) {
        const m = M.mul(M.trans(0, -k * 7 + 6, 0), M.mul(M.rot(-Math.PI / 2, 0.5, 0), M.esc(0.42)));
        it.push(item(malhas.vidro, m, com(mats.vidro, { alfa: 0.05, tela: [0, 9.6, 1.4, 0.55] })));
      }
    },
    (it) => {
      const m = M.mul(M.rot(-Math.PI / 2, 0.5, 0), M.esc(0.56));
      it.push(item(malhas.bateria, m, mats.bateria), item(malhas.bateriaFace, m, mats.bateriaFace));
    },
    (it) => it.push(item(malhas.conector, M.mul(M.rot(-0.5, 0.6, 0), M.esc(1.3)), mats.comp)),
    (it) => {
      const m = M.mul(M.rot(-1.05, 0.35, 0), M.esc(0.95));
      it.push(item(malhas.camCartao, m, mats.comp), item(malhas.camCartaoVidro, m, mats.lente));
    },
    (it, t) => {
      for (let k = 0; k < 3; k++) it.push(item(malhas.quadrado, M.mul(M.trans(0, -k * 6 + 4, 0), M.mul(M.rot(-Math.PI / 2, 0.78, 0), M.esc(0.62))), mats.quadrado));
      it.push(item(malhas.plano, M.mul(M.trans(0, 4.6, 0), M.mul(M.rot(-Math.PI / 2, 0.78, 0), M.esc(34))), com(mats.codigo, { alfa: 1.6 })));
    },
    (it, t) => {
      const B = M.mul(M.trans(-4, -6, 0), M.mul(M.rot(-Math.PI / 2, 0.7, 0), M.esc(0.62)));
      it.push(item(malhas.placaN, B, mats.placa), item(malhas.placaNFace, B, mats.placaNFace), item(malhas.placaNComp, B, mats.comp), item(malhas.socNTampa, B, mats.socTampa), item(malhas.socNAro, B, mats.socAro));
      it.push(item(malhas.ferro, M.mul(M.trans(2.7, -1.15, 4.7), M.rot(-0.9, 0.6, 0)), mats.comp));
      const k = 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 3.1);
      it.push(item(malhas.plano, M.mul(M.trans(1.5, -3.8, 3), M.esc(16)), com(mats.luz, { alfa: 1.4 * k })));
    }
  ];

  iphone.cartao = function (i, ret, e) {
    if (!iphone.pronto || !CARTOES[i] || !preparar(ret)) return;
    const t = e.t, h = e.foco || 0;
    const giro = Math.sin(t * 0.5 + i) * 0.06 + h * 0.25;
    const c = camera(ret, [Math.sin(giro) * 116, 56 + h * 5, Math.cos(giro) * 116], [0, 0, 0], 0.36, t, null);
    const itens = [];
    CARTOES[i](itens, t);
    const flut = M.trans(0, Math.sin(t * 1.1 + i) * 1.2 + h * 3, 0);
    itens.forEach(it => { it.m = M.mul(flut, it.m); });
    render(c, itens);
  };

  iphone.pedestal = function (i, ret, e) {
    if (!iphone.pronto || !preparar(ret)) return;
    const t = e.t, h = e.foco || 0, fl = Math.sin(t * 1.2 + i * 1.4) * 1.4;
    const c = camera(ret, [-70, 100, 172], [0, 18, 0], 0.4, t, null);
    const base = M.rot(-Math.PI / 2, 0.42, 0);
    const pulso = 0.8 + 0.2 * Math.sin(t * 1.8 + i);
    const itens = [item(malhas.pedestal, base, mats.pedestal), item(malhas.pedestalAro, base, com(mats.socAro, { emis: mats.socAro.emis.map(v => v * pulso) }))];
    const lad = M.mul(M.trans(0, 30 + fl + h * 4, 0), M.mul(M.rot(-0.2 - h * 0.08, 0.42, 0), M.trans(0, 0, 0)));
    itens.push(item(malhas.ladrilho, lad, mats.ladrilho), item(malhas.plano, M.mul(lad, M.mul(M.trans(0, 0, 1.8), M.esc(36))), com(mats.icones[i % 4], { alfa: pulso + h * 0.3 })));
    itens.push(item(malhas.plano, M.mul(base, M.mul(M.trans(0, 0, 4.8), M.esc(44))), com(mats.luz, { alfa: 0.22 * pulso })));
    render(c, itens);
  };
})(window, document);
/*! RNCWEB · iPhone 13 Pro Max procedural */

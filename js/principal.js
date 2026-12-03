/*! RNCWEB · motor visual e interações */
(() => {
  'use strict';

  const CONFIG = {
    whatsapp: '5500000000000',
    saudacao: 'Olá, RNCWEB! Gostaria de solicitar um orçamento.',
    autoplayAvaliacoes: 6500
  };

  const raiz = document.documentElement;
  const corpo = document.body;
  const estilo = getComputedStyle(raiz);
  const variavel = nome => estilo.getPropertyValue(nome).trim();
  const reduzido = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const memoria = navigator.deviceMemory || 4;
  const nucleos = navigator.hardwareConcurrency || 4;
  const aparelhoFraco = memoria <= 3 || nucleos <= 4;
  let detalhe = aparelhoFraco ? 0.6 : 1;
  const densidade = () => Math.min(window.devicePixelRatio || 1, aparelhoFraco ? 1 : 1.5);
  const limitar = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const misturar = (a, b, t) => a + (b - a) * t;
  const suave = t => t * t * (3 - 2 * t);
  const saida = t => 1 - Math.pow(1 - t, 3);
  const n = v => Math.round(v * 100) / 100;
  const temObservador = 'IntersectionObserver' in window;

  if (!reduzido) raiz.classList.add('movimento');
  if (aparelhoFraco) raiz.classList.add('leve');

  function rgb(cor, reserva) {
    let h = (cor || reserva).replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const v = parseInt(h, 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const CORES = {
    ouro: rgb(variavel('--onda-ouro'), '#e2a462'),
    brilho: rgb(variavel('--onda-brilho'), '#ffd59c'),
    creme: rgb(variavel('--onda-creme'), '#7a5a43'),
    tela: rgb(variavel('--tela-onda'), '#f1bb7d')
  };

  function aleatorio(semente) {
    let s = semente >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  let contador = 0;
  const novoId = p => `${p}${(++contador).toString(36)}`;

  function arredondado(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    return `M${n(x + r)} ${n(y)}H${n(x + w - r)}A${n(r)} ${n(r)} 0 0 1 ${n(x + w)} ${n(y + r)}V${n(y + h - r)}A${n(r)} ${n(r)} 0 0 1 ${n(x + w - r)} ${n(y + h)}H${n(x + r)}A${n(r)} ${n(r)} 0 0 1 ${n(x)} ${n(y + h - r)}V${n(y + r)}A${n(r)} ${n(r)} 0 0 1 ${n(x + r)} ${n(y)}Z`;
  }
  const circulo = (cx, cy, r) => `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`;

  function projecao(a, b, c, d, ex, ey) {
    const p = { a, b, c, d, ex, ey, tx: 0, ty: 0 };
    p.ponto = (x, y, h = 0) => [a * x + c * y - ex * h + p.tx, b * x + d * y - ey * h + p.ty];
    p.centrar = (x, y, h, alvoX, alvoY) => {
      p.tx = 0; p.ty = 0;
      const [px, py] = p.ponto(x, y, h);
      p.tx = alvoX - px; p.ty = alvoY - py;
      p.m = `matrix(${a} ${b} ${c} ${d} ${n(p.tx)} ${n(p.ty)})`;
      return p;
    };
    p.m = `matrix(${a} ${b} ${c} ${d} 0 0)`;
    p.caixa = (pontos, alturas, margem) => {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      pontos.forEach(([x, y]) => alturas.forEach(h => {
        const [X, Y] = p.ponto(x, y, h);
        x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y);
      }));
      return { x: n(x0 - margem), y: n(y0 - margem), w: n(x1 - x0 + margem * 2), h: n(y1 - y0 + margem * 2) };
    };
    return p;
  }

  function planoParede(p, lado, W, H) {
    if (lado === 'base') {
      const [x0, y0] = p.ponto(0, H);
      return `matrix(${p.a} ${p.b} ${p.ex} ${p.ey} ${n(x0)} ${n(y0)})`;
    }
    const [x0, y0] = p.ponto(W, 0);
    return `matrix(${p.c} ${p.d} ${p.ex} ${p.ey} ${n(x0)} ${n(y0)})`;
  }

  function desenhista(p) {
    const defs = [];
    const partes = [];
    const brilhos = [];
    const mover = h => `translate(${n(-p.ex * h)} ${n(-p.ey * h)})`;
    const api = {
      p,
      brilhos,
      grad(paradas, x1 = 0, y1 = 0, x2 = 1, y2 = 1) {
        const id = novoId('g');
        defs.push(`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${paradas.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`);
        return `url(#${id})`;
      },
      radial(paradas, cx = 0.5, cy = 0.5, r = 0.5) {
        const id = novoId('r');
        defs.push(`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${paradas.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`);
        return `url(#${id})`;
      },
      solido(d, h0, h1, parede, topo, borda, largura = 1) {
        const id = novoId('f');
        defs.push(`<path id="${id}" d="${d}" transform="${p.m}"/>`);
        const passos = Math.max(1, Math.min(18, Math.ceil(Math.abs(h1 - h0) / 1.1)));
        let s = '';
        for (let k = 0; k < passos; k++) {
          s += `<use href="#${id}" transform="${mover(h0 + ((h1 - h0) * k) / passos)}" fill="${parede}"/>`;
        }
        if (topo) s += `<use href="#${id}" transform="${mover(h1)}" fill="${topo}"${borda ? ` stroke="${borda}" stroke-width="${largura}"` : ''}/>`;
        partes.push(s);
        return id;
      },
      lamina(d, h0, h1, contorno, preenchimento, largura = 0.9) {
        const id = novoId('f');
        defs.push(`<path id="${id}" d="${d}" transform="${p.m}"/>`);
        partes.push(`<use href="#${id}" transform="${mover(h0)}" fill="none" stroke="${contorno}" stroke-width="${largura}" stroke-opacity=".55"/><use href="#${id}" transform="${mover(h1)}" fill="${preenchimento}" stroke="${contorno}" stroke-width="${largura}"/>`);
        return id;
      },
      plano(conteudo, h = 0) {
        partes.push(`<g transform="${mover(h)} ${p.m}">${conteudo}</g>`);
      },
      parede(lado, conteudo, W, H, h = 0) {
        partes.push(`<g transform="${mover(h)} ${planoParede(p, lado, W, H)}">${conteudo}</g>`);
      },
      recorte(d, h = 0) {
        const id = novoId('k');
        defs.push(`<clipPath id="${id}"><path d="${d}" transform="${mover(h)} ${p.m}"/></clipPath>`);
        return id;
      },
      bruto(markup) { partes.push(markup); },
      brilho(x, y, h, tamanho, achatar = 0.62) { brilhos.push({ x, y, h, tamanho, achatar }); },
      svg(caixa) {
        return `<svg viewBox="${caixa.x} ${caixa.y} ${caixa.w} ${caixa.h}" aria-hidden="true" focusable="false"><defs>${defs.join('')}</defs>${partes.join('')}</svg>`;
      }
    };
    return api;
  }

  const OURO_PAREDE = [[0, '#6b4a2e'], [0.16, '#f0cc9a'], [0.34, '#8b623e'], [0.52, '#e7b97f'], [0.74, '#5a3e28'], [0.9, '#d8a875'], [1, '#8a6342']];
  const OURO_TOPO = [[0, '#f7dbb2'], [0.3, '#b08355'], [0.6, '#f1c994'], [1, '#8a6140']];
  const METAL = [[0, '#ece5dc'], [0.4, '#8f877e'], [0.7, '#d8d0c6'], [1, '#77706a']];

  const CEL = { W: 200, H: 430, R: 34 };

  const PECAS = {
    carcaca(c) {
      const { W, H, R } = CEL;
      c.solido(arredondado(0, 0, W, H, R), -19, 0, c.grad(OURO_PAREDE, 0, 0, 1, 0.35), c.grad(OURO_TOPO));
      let furos = '';
      [42, 49, 56, 63, 70, 130, 137, 144, 151, 158].forEach(s => { furos += circulo(s, 10, 1.9); });
      c.parede('base', `<path d="M${R} 3H${W - R}" stroke="rgba(255,244,228,.55)" stroke-width=".8"/><path d="${furos}" fill="#0b0907"/><path d="${arredondado(86, 6.4, 28, 7.2, 3.6)}" fill="#060504" stroke="#3d2b1c" stroke-width=".7"/><path d="M${R + 10} 0v19M${W - R - 10} 0v19" stroke="rgba(40,28,18,.55)" stroke-width="1.2"/>`, W, H);
      c.parede('lado', `<path d="${arredondado(118, 6, 62, 6.4, 3.2)}" fill="${c.grad(OURO_TOPO, 0, 0, 1, 0)}" stroke="#5c3f27" stroke-width=".6"/><path d="M${R} 3H${H - R}" stroke="rgba(255,244,228,.45)" stroke-width=".8"/>`, W, H);
      const cavidade = arredondado(7, 7, W - 14, H - 14, R - 7);
      const corte = c.recorte(cavidade);
      const fundo = c.grad([[0, '#1e1813'], [0.55, '#0d0b09'], [1, '#1a1410']]);
      const parede = c.grad([[0, '#5a412c'], [0.5, '#21170f'], [1, '#120d09']]);
      const descer = 14;
      const anel = c.grad(OURO_TOPO);
      c.bruto(`<g clip-path="url(#${corte})"><path d="${cavidade}" transform="${c.p.m}" fill="${parede}"/><g transform="translate(${n(c.p.ex * descer)} ${n(c.p.ey * descer)}) ${c.p.m}"><path d="${cavidade}" fill="${fundo}"/><path d="${arredondado(22, 36, 156, 262, 16)}" fill="#14100d" stroke="rgba(217,160,106,.28)" stroke-width="1"/><circle cx="100" cy="168" r="46" fill="none" stroke="rgba(217,160,106,.22)" stroke-width="2"/><path d="${arredondado(36, 352, 64, 52, 8)}" fill="#1f1914" stroke="rgba(217,160,106,.3)" stroke-width=".8"/><path d="${arredondado(112, 350, 58, 46, 6)}" fill="#251d16" stroke="rgba(217,160,106,.22)" stroke-width=".8"/><path d="M100 300V336H150" fill="none" stroke="rgba(217,160,106,.35)" stroke-width="3"/><path d="${circulo(20, 22, 3.4)}${circulo(180, 22, 3.4)}${circulo(20, 408, 3.4)}${circulo(180, 408, 3.4)}${circulo(100, 330, 2.6)}" fill="${anel}"/></g></g>`);
      c.brilho(W - 4, 8, 0, 40);
      c.brilho(W, H * 0.6, -10, 26);
    },
    placa(c) {
      const { W, H, R } = CEL;
      c.solido(arredondado(5, 5, W - 10, H - 10, R - 5), -5, 0, '#3b2a1c', c.grad([[0, '#1d1814'], [0.5, '#100e0c'], [1, '#1a1511']]), 'rgba(217,160,106,.65)', 1.2);
      const r = aleatorio(11);
      let trilhas = '';
      for (let i = 0; i < 46; i++) {
        const x = 16 + r() * 168, y = 18 + r() * 394, l = 14 + r() * 46;
        if (r() > 0.5) trilhas += `M${n(x)} ${n(y)}h${n(Math.min(l, 186 - x))}`;
        else trilhas += `M${n(x)} ${n(y)}v${n(Math.min(l, 414 - y))}`;
      }
      let capacitores = '', sombras = '', chips = '';
      for (let i = 0; i < 70; i++) capacitores += arredondado(14 + r() * 168, 18 + r() * 392, 3 + r() * 3, 5 + r() * 4, 1);
      for (let i = 0; i < 22; i++) {
        const x = 14 + r() * 156, y = 20 + r() * 370, w = 8 + r() * 20, h = 6 + r() * 16;
        sombras += arredondado(x + 1.6, y + 2.2, w, h, 1.5);
        chips += arredondado(x, y, w, h, 1.5);
      }
      c.plano(`<path d="${trilhas}" stroke="rgba(214,160,100,.42)" stroke-width=".9" fill="none"/><path d="M100 292V230H152M134 326H186M100 360V396M66 326H16M134 306H170V262" stroke="rgba(255,200,130,.8)" stroke-width="1.5" fill="none"/><path d="${sombras}" fill="#050403"/><path d="${chips}" fill="#3a322b" stroke="rgba(214,196,176,.7)" stroke-width=".7"/><path d="${capacitores}" fill="#c49a68"/>`);
      const ouro = c.grad(OURO_TOPO);
      c.solido(arredondado(22, 150, 30, 58, 4), 0, 3.5, '#0f0c0a', '#221c17', 'rgba(217,160,106,.5)', 0.8);
      c.solido(arredondado(24, 236, 42, 30, 3), 0, 3, '#0f0c0a', '#1f1a15', 'rgba(217,160,106,.4)', 0.8);
      c.solido(arredondado(150, 236, 34, 26, 3), 0, 3, '#0f0c0a', '#1f1a15', 'rgba(217,160,106,.4)', 0.8);
      c.solido(arredondado(126, 150, 60, 72, 6), 0, 4.5, c.grad(METAL, 0, 0, 1, 0.3), c.grad(METAL), 'rgba(255,255,255,.45)', 0.8);
      c.solido(arredondado(16, 300, 42, 52, 5), 0, 3.5, '#120f0c', '#1c1713', 'rgba(217,160,106,.45)', 0.8);
      c.solido(arredondado(140, 34, 44, 18, 3), 0, 3, '#7a5530', ouro);
      c.solido(arredondado(18, 378, 40, 20, 3), 0, 3, '#7a5530', ouro);
      c.solido(arredondado(76, 392, 52, 16, 3), 0, 3, '#7a5530', ouro);
      c.solido(arredondado(64, 290, 72, 72, 7), 0, 6, c.grad(OURO_PAREDE, 0, 0, 1, 0.4), c.grad([[0, '#f6d3a0'], [0.45, '#b07a45'], [1, '#e9b77d']]), '#ffe0b0', 0.9);
      c.plano(`<path d="${arredondado(78, 304, 44, 44, 4)}" fill="#1b140f" stroke="rgba(255,214,160,.6)" stroke-width=".9"/><path d="M90 326h20M100 316v20" stroke="rgba(255,214,160,.3)" stroke-width="1"/>`, 6);
      c.brilho(100, 326, 6, 150);
      c.brilho(100, 326, 6, 54);
    },
    bateria(c) {
      const { W, H, R } = CEL;
      c.lamina(arredondado(0, 0, W, H, R), -2.5, 0, 'rgba(243,201,149,.55)', 'rgba(255,236,214,.03)');
      c.solido(arredondado(60, 312, 34, 22, 4), 0, 2, '#6b4a2c', c.grad(OURO_TOPO));
      c.solido(arredondado(24, 64, 152, 240, 18), 0, 15, c.grad([[0, '#7a5a3e'], [0.25, '#ecd3b0'], [0.5, '#9b7a59'], [0.75, '#f4dfc0'], [1, '#86664a']], 0, 0, 1, 0.4), c.grad([[0, '#f1dfc4'], [0.45, '#b69878'], [1, '#e5caa6']]), 'rgba(255,242,224,.8)', 0.9);
      const raio = 'M108 146L82 192H99L90 230L120 178H102L111 146Z';
      c.plano(`<path d="${arredondado(33, 73, 134, 222, 13)}" fill="none" stroke="rgba(90,64,42,.3)" stroke-width="1.3"/><path d="${raio}" fill="rgba(255,150,60,.2)" stroke="rgba(255,160,70,.32)" stroke-width="11" stroke-linejoin="round"/><path d="${raio}" fill="rgba(255,170,80,.25)" stroke="rgba(255,190,110,.6)" stroke-width="5" stroke-linejoin="round"/><path d="${raio}" fill="none" stroke="#fff0d0" stroke-width="2" stroke-linejoin="round"/>`, 15);
      c.brilho(100, 188, 15, 110);
    },
    cameras(c) {
      const { W, H, R } = CEL;
      c.lamina(arredondado(0, 0, W, H, R), -2.5, 0, 'rgba(243,201,149,.55)', 'rgba(255,236,214,.03)');
      c.plano(`<path d="${arredondado(11, 11, W - 22, H - 22, R - 11)}" fill="none" stroke="rgba(243,201,149,.12)" stroke-width="1"/><path d="M110 134V170H64V206" fill="none" stroke="rgba(217,160,106,.45)" stroke-width="5" stroke-linecap="round"/><path d="${arredondado(92, 32, 106, 110, 26)}" fill="#120f0d" stroke="rgba(217,160,106,.5)" stroke-width="1"/>`);
      c.solido(arredondado(102, 40, 88, 92, 22), 0, 7, c.grad(OURO_PAREDE, 0, 0, 1, 0.4), c.grad([[0, '#2f271f'], [1, '#141110']]), 'rgba(243,201,149,.9)', 1);
      const anel = c.grad(OURO_PAREDE, 0, 0, 1, 0.5);
      const topo = c.grad([[0, '#f8deb6'], [0.5, '#9a6c43'], [1, '#e2b37c']]);
      const lente = c.radial([[0, '#2c5a8e'], [0.35, '#12253b'], [0.75, '#05070a'], [1, '#020203']], 0.45, 0.42, 0.6);
      [[126, 64], [126, 108], [166, 86]].forEach(([x, y]) => {
        c.solido(circulo(x, y, 16.5), 7, 16, anel, topo, '#6e4c30', 0.7);
        c.plano(`<circle cx="${x}" cy="${y}" r="12.4" fill="#0a0908" stroke="#3a2c20" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="9.4" fill="${lente}"/><circle cx="${x}" cy="${y}" r="4.6" fill="rgba(80,140,230,.35)"/><circle cx="${x - 3.2}" cy="${y - 3.6}" r="2.1" fill="rgba(255,255,255,.8)"/>`, 16);
        c.brilho(x, y, 16, 40);
      });
      c.plano(`<circle cx="166" cy="53" r="4.4" fill="#f6e7cb"/><circle cx="168" cy="119" r="4.4" fill="#131110" stroke="#5a4330" stroke-width=".8"/><circle cx="147" cy="123" r="1.8" fill="#0b0a09"/>`, 7);
    },
    vidro(c) {
      const { W, H, R } = CEL;
      c.lamina(arredondado(0, 0, W, H, R), -2.5, 0, 'rgba(243,201,149,.6)', 'rgba(255,238,220,.035)');
      c.plano(`<path d="${arredondado(12, 12, W - 24, H - 24, R - 12)}" fill="none" stroke="rgba(243,201,149,.15)" stroke-width="1"/>`);
    },
    tela(c) {
      const { W, H, R } = CEL;
      c.solido(arredondado(0, 0, W, H, R), -9, 0, c.grad(OURO_PAREDE, 0, 0, 1, 0.3), c.grad(OURO_TOPO));
      c.parede('base', `<path d="${arredondado(84, 3.2, 32, 3.4, 1.7)}" fill="#120e0b"/>`, W, H);
      const vidro = c.grad([[0, '#2a211a'], [0.4, '#0b0908'], [1, '#17120e']]);
      const reflexo = c.grad([[0, 'rgba(255,240,220,.16)'], [0.28, 'rgba(255,240,220,.04)'], [0.3, 'rgba(255,240,220,0)'], [1, 'rgba(255,240,220,0)']], 0, 0, 1, 0.55);
      c.plano(`<path d="${arredondado(3, 3, W - 6, H - 6, R - 3)}" fill="#080706"/><path d="${arredondado(8, 8, W - 16, H - 16, R - 8)}" fill="${vidro}"/><path d="${arredondado(8, 8, W - 16, H - 16, R - 8)}" fill="${reflexo}"/><path d="${arredondado(80, 15, 40, 11, 5.5)}" fill="#000"/><circle cx="112" cy="20.5" r="2.4" fill="#1b2536"/>`);
      c.brilho(W - 6, 6, 0, 46);
      c.brilho(4, H * 0.7, 0, 30);
    }
  };

  const VISTAS = {
    explodida: { proj: () => projecao(0.8, 0.11, -0.24, 0.26, 0.2, 1), vao: 46, extraTela: 30, margem: 14, reserva: true },
    final: { proj: () => projecao(0.78, 0.12, -0.42, 0.7, 0.3, 0.95), vao: 70, extraTela: 20, margem: 24, reserva: false }
  };
  const ORDEM = ['carcaca', 'placa', 'vidro', 'bateria', 'cameras', 'vidro', 'tela'];
  const PRINCIPAIS = { carcaca: 0, placa: 1, bateria: 2, cameras: 3, tela: 4 };

  function pontosPercentuais(c, caixa) {
    return c.brilhos.map(b => {
      const [X, Y] = c.p.ponto(b.x, b.y, b.h);
      const w = (b.tamanho * 0.32 / caixa.w) * 100;
      const h = ((b.tamanho * 0.32 * b.achatar) / caixa.h) * 100;
      return `<span class="brilho" style="left:${n(((X - caixa.x) / caixa.w) * 100)}%;top:${n(((Y - caixa.y) / caixa.h) * 100)}%;width:${n(w)}%;height:${n(h)}%"></span>`;
    }).join('');
  }

  const SETA_SVG = '<svg viewBox="0 0 24 34"><path d="M5 13l7-7 7 7M5 22l7-7 7 7"/><path d="M12 24v10" stroke-opacity=".5"/></svg>';

  function montarCelular(el) {
    const vista = VISTAS[el.dataset.vista] || VISTAS.explodida;
    const p = vista.proj();
    const { W, H } = CEL;
    const caixa = p.caixa([[0, 0], [W, 0], [0, H], [W, H]], [-20, 22], vista.margem);
    const alcance = (vista.vao * 4 + vista.extraTela) * 1;
    const total = vista.reserva ? caixa.h + alcance * Math.abs(p.ey) : caixa.h;
    el.style.setProperty('--proporcao', `${n((total / caixa.w) * 100)}%`);
    const camadas = [];
    let html = '';
    ORDEM.forEach((nome, i) => {
      const c = desenhista(p);
      PECAS[nome](c);
      html += `<div class="camada camada-${nome}" style="height:${n((caixa.h / total) * 100)}%">${c.svg(caixa)}${nome === 'tela' ? '<canvas></canvas>' : ''}${pontosPercentuais(c, caixa)}</div>`;
      camadas.push({ nome, indice: nome === 'vidro' ? (i < 4 ? 1.5 : 3.5) : PRINCIPAIS[nome] });
    });
    if (vista.reserva) {
      [0.5, 1.5, 2.5, 3.5].forEach(indice => {
        const [X, Y] = p.ponto(W * 0.5, H * 0.46, vista.vao * 0.5);
        html += `<div class="camada camada-seta" style="height:${n((caixa.h / total) * 100)}%"><span class="seta-pecas" style="left:${n(((X - caixa.x) / caixa.w) * 100)}%;top:${n(((Y - caixa.y) / caixa.h) * 100)}%">${SETA_SVG}</span></div>`;
        camadas.push({ nome: 'seta', indice });
      });
    }
    el.innerHTML = html;
    const elementos = el.querySelectorAll('.camada');
    camadas.forEach((c, i) => { c.el = elementos[i]; c.tx = null; c.ty = null; c.op = null; });
    const tela = el.querySelector('.camada-tela canvas');
    return {
      el, p, caixa, vista, camadas, total,
      setas: el.querySelectorAll('.camada-seta'),
      tela: tela ? new CanvasProjetado(tela, p, caixa, desenharOndaTela) : null,
      atual: { e: 0, escala: 1, setas: 0, vidros: 1, y: 0 },
      alvo: { e: 0, escala: 1, setas: 0, vidros: 1, y: 0 },
      escalaAplicada: null,
      setasAplicadas: null
    };
  }

  function aplicarCelular(cel) {
    const { atual, camadas, vista, caixa, p } = cel;
    const e = atual.e;
    camadas.forEach(c => {
      let off = c.indice * vista.vao * e;
      if (c.nome === 'tela') off += vista.extraTela * e;
      if (c.nome === 'vidro') off += 6 * e;
      const tx = n((-p.ex * off / caixa.w) * 100);
      const ty = n((-p.ey * off / caixa.h) * 100);
      const sc = vista.reserva ? n(1 + c.indice * 0.018 * e) : 1;
      if (tx !== c.tx || ty !== c.ty || sc !== c.sc) {
        c.el.style.transform = `translate3d(${tx}%,${ty}%,0)${sc !== 1 ? ` scale(${sc})` : ''}`;
        c.tx = tx; c.ty = ty; c.sc = sc;
      }
      if (c.nome === 'vidro') {
        const op = n(atual.vidros);
        if (op !== c.op) { c.el.style.opacity = op; c.op = op; }
      }
    });
    const escala = n(atual.escala * 1000) / 1000;
    const y = n(atual.y);
    if (escala !== cel.escalaAplicada || y !== cel.yAplicado) {
      cel.el.style.transform = escala === 1 && !y ? '' : `translate3d(0,${y}%,0) scale(${escala})`;
      cel.escalaAplicada = escala;
      cel.yAplicado = y;
    }
    const s = n(atual.setas);
    if (s !== cel.setasAplicadas) {
      for (let i = 0; i < cel.setas.length; i++) cel.setas[i].style.opacity = s;
      cel.setasAplicadas = s;
    }
  }

  class CanvasProjetado {
    constructor(canvas, p, caixa, pintar) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.p = p;
      this.caixa = caixa;
      this.pintar = pintar;
      this.visivel = !temObservador;
      this.w = 0;
    }
    medir() {
      const w = this.canvas.offsetWidth, h = this.canvas.offsetHeight;
      if (!w || !h) return;
      const dpr = densidade();
      this.w = w; this.h = h;
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.escala = (w / this.caixa.w) * dpr;
      this.cache = null;
    }
    desenhar(t) {
      if (!this.w) this.medir();
      if (!this.w) return;
      const { ctx, p, caixa, escala } = this;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      ctx.setTransform(escala, 0, 0, escala, -caixa.x * escala, -caixa.y * escala);
      this.pintar(this, ctx, p, t);
    }
  }

  function desenharOndaTela(self, ctx, p, t) {
    const { W, H, R } = CEL;
    if (!self.cache) {
      const recorte = new Path2D(arredondado(8, 8, W - 16, H - 16, R - 8));
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, rgba(CORES.tela, 0.15));
      grad.addColorStop(0.22, rgba(CORES.tela, 0.95));
      grad.addColorStop(0.6, rgba(CORES.tela, 0.7));
      grad.addColorStop(1, rgba(CORES.tela, 0.08));
      self.cache = { recorte, grad };
    }
    ctx.save();
    ctx.transform(p.a, p.b, p.c, p.d, p.tx, p.ty);
    ctx.clip(self.cache.recorte);
    ctx.strokeStyle = self.cache.grad;
    ctx.lineWidth = 0.65;
    const linhas = Math.round(14 + 22 * detalhe);
    for (let i = 0; i < linhas; i++) {
      const u = i / (linhas - 1);
      ctx.globalAlpha = 0.25 + 0.75 * Math.sin(u * Math.PI);
      ctx.beginPath();
      for (let y = 4; y <= H; y += 11) {
        const fase = y * 0.0105 + t * 0.55 + u * 1.3;
        const x = 100 + 66 * Math.sin(fase) * Math.cos(u * 2.4 - t * 0.32 + y * 0.0042) + (u - 0.5) * 34;
        if (y === 4) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  const NUCLEO = { S: 200, R: 16, vao: 102 };
  const PLACAS = {
    base(c) {
      const { S, R } = NUCLEO;
      c.solido(arredondado(0, 0, S, S, R), -22, 0, c.grad(OURO_PAREDE, 0, 0, 1, 0.3), c.grad([[0, '#2a2018'], [0.5, '#120e0b'], [1, '#221a14']]), 'rgba(243,201,149,.85)', 1.2);
      c.plano(`<path d="${arredondado(10, 10, S - 20, S - 20, R - 8)}" fill="none" stroke="rgba(243,201,149,.25)" stroke-width="1"/><circle cx="100" cy="100" r="66" fill="none" stroke="rgba(255,206,140,.85)" stroke-width="2.2"/><circle cx="100" cy="100" r="76" fill="none" stroke="rgba(255,206,140,.25)" stroke-width="1"/><circle cx="100" cy="100" r="54" fill="none" stroke="rgba(255,206,140,.18)" stroke-width="6"/>`);
      c.brilho(100, 100, 0, 210, 0.5);
      c.brilho(S, 0, 0, 60);
    },
    circuito(c) {
      const { S, R } = NUCLEO;
      c.solido(arredondado(0, 0, S, S, R), -6, 0, '#3b2a1c', c.grad([[0, '#1f1914'], [1, '#0e0c0a']]), 'rgba(217,160,106,.7)', 1.1);
      const r = aleatorio(5);
      let linhas = '';
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2;
        const x = 100 + Math.cos(a) * 88, y = 100 + Math.sin(a) * 88;
        linhas += `M100 100L${n(100 + Math.cos(a) * 34)} ${n(100 + Math.sin(a) * 34)}H${n(x)}V${n(y)}`;
      }
      c.plano(`<path d="${linhas}" stroke="rgba(255,196,120,.5)" stroke-width="1.1" fill="none"/>`);
      const metal = c.grad(METAL);
      const lado = c.grad([[0, '#0c0a08'], [1, '#2a231d']], 0, 0, 1, 0.4);
      for (let i = 0; i < 44; i++) {
        const w = 12 + r() * 22, h = 9 + r() * 16;
        const x = 10 + r() * (S - 20 - w), y = 10 + r() * (S - 20 - h);
        if (x + w > 64 && x < 136 && y + h > 64 && y < 136) continue;
        const z = r();
        c.solido(arredondado(x, y, w, h, 2), 0, 3 + r() * 6, lado, z > 0.84 ? metal : z > 0.74 ? c.grad(OURO_TOPO) : '#2a231d', 'rgba(230,200,160,.5)', 0.6);
      }
      c.brilho(100, 100, 0, 180, 0.55);
    },
    core(c) {
      const { S, R } = NUCLEO;
      c.lamina(arredondado(0, 0, S, S, R), -3, 0, 'rgba(255,214,160,.8)', 'rgba(24,19,15,.5)', 1);
      let pinos = '';
      for (let k = 0; k < 15; k++) {
        const v = 52 + k * 6.9;
        pinos += `M${n(v)} 36v8M${n(v)} 156v8M36 ${n(v)}h8M156 ${n(v)}h8`;
      }
      c.plano(`<path d="${pinos}" stroke="#e7b06d" stroke-width="2.4"/><path d="${arredondado(40, 40, 120, 120, 10)}" fill="none" stroke="rgba(255,200,130,.35)" stroke-width="1"/>`);
      c.solido(arredondado(46, 46, 108, 108, 9), 0, 12, c.grad(OURO_PAREDE, 0, 0, 1, 0.4), c.grad([[0, '#2c2119'], [1, '#100c09']]), '#ffd9a0', 1.6);
      c.plano(`<path d="${arredondado(56, 56, 88, 88, 6)}" fill="none" stroke="rgba(255,214,160,.65)" stroke-width="1.2"/>`, 12);
      const [X, Y] = c.p.ponto(100, 100, 12);
      c.bruto(`<g font-family="Outfit,Arial,sans-serif" font-weight="500" fill="#f8dcb3" text-anchor="middle" letter-spacing="1.2"><path d="M${n(X - 7)} ${n(Y - 30)}h14v14h-14zM${n(X - 3.5)} ${n(Y - 26.5)}h7v7h-7z" fill="none" stroke="#ffd59c" stroke-width="1.1"/><text x="${n(X)}" y="${n(Y + 1)}" font-size="8.6">CORE</text><text x="${n(X)}" y="${n(Y + 13)}" font-size="8.6">DE DIAGNÓSTICO</text><text x="${n(X)}" y="${n(Y + 26)}" font-size="8.2" letter-spacing="1.6">RNCWEB</text></g>`);
      c.brilho(100, 100, 12, 260, 0.55);
      c.brilho(100, 100, 12, 110, 0.55);
    },
    analise(c) {
      const { S, R } = NUCLEO;
      c.lamina(arredondado(0, 0, S, S, R), -3, 0, 'rgba(255,214,160,.9)', 'rgba(255,240,222,.05)', 1.1);
      c.brilho(S, 0, 0, 70);
      c.brilho(0, S, 0, 50);
    }
  };

  function desenharMalha(self, ctx, p, t) {
    const passos = Math.round(18 + 16 * detalhe);
    ctx.fillStyle = rgba(CORES.brilho, 1);
    for (let i = 0; i <= passos; i++) {
      for (let j = 0; j <= passos; j++) {
        const x = 14 + (172 * i) / passos, y = 14 + (172 * j) / passos;
        const d = (x - 100) * (x - 100) + (y - 100) * (y - 100);
        const z = 12 * Math.sin(x * 0.045 + t * 1.1) * Math.cos(y * 0.04 - t * 0.8) + 46 * Math.exp(-d / 2200) * (0.7 + 0.3 * Math.sin(t * 1.6));
        const X = p.a * x + p.c * y + p.tx, Y = p.b * x + p.d * y + p.ty - z - 10;
        ctx.globalAlpha = 0.2 + 0.7 * Math.exp(-d / 4200);
        ctx.fillRect(X - 0.75, Y - 0.75, 1.5, 1.5);
      }
    }
    ctx.globalAlpha = 1;
  }

  function montarNucleo(el) {
    const p = projecao(0.9, 0.5, -0.9, 0.5, 0, 1);
    const { S, vao } = NUCLEO;
    const caixa = p.caixa([[0, 0], [S, 0], [0, S], [S, S]], [-24, 34], 22);
    const total = caixa.h + vao * 3;
    el.style.setProperty('--proporcao', `${n((total / caixa.w) * 100)}%`);
    let html = '';
    ['base', 'circuito', 'core', 'analise'].forEach((nome, i) => {
      const c = desenhista(p);
      PLACAS[nome](c);
      html += `<div class="camada placa-${nome}" style="height:${n((caixa.h / total) * 100)}%;transform:translate3d(0,${n((-vao * i / caixa.h) * 100)}%,0)"><div class="flutua">${c.svg(caixa)}${nome === 'analise' ? '<canvas></canvas>' : ''}${pontosPercentuais(c, caixa)}${nome === 'circuito' ? pulsos(p, caixa) : ''}</div></div>`;
    });
    el.innerHTML = html;
    medidores.push(ajustarPulsos(el, caixa));
    return new CanvasProjetado(el.querySelector('canvas'), p, caixa, desenharMalha);
  }

  const ROTAS_PULSO = [[100, 100, 188, 100], [100, 100, 100, 188], [100, 100, 12, 100], [100, 100, 100, 12], [130, 100, 186, 160], [100, 130, 40, 186]];

  function pulsos(p, caixa) {
    return ROTAS_PULSO.map(([x0, y0, x1, y1], i) => {
      const [A, B] = p.ponto(x0, y0);
      const [C, D] = p.ponto(x1, y1);
      return `<span class="pulso" data-dx="${n(C - A)}" data-dy="${n(D - B)}" style="left:${n(((A - caixa.x) / caixa.w) * 100)}%;top:${n(((B - caixa.y) / caixa.h) * 100)}%;animation-delay:${n(-i * 0.65)}s"></span>`;
    }).join('');
  }

  function ajustarPulsos(el, caixa) {
    const lista = el.querySelectorAll('.pulso');
    const camada = el.querySelector('.placa-circuito');
    return () => {
      const escala = (camada.offsetWidth || 0) / caixa.w;
      for (let i = 0; i < lista.length; i++) {
        lista[i].style.setProperty('--dx', `${n(lista[i].dataset.dx * escala)}px`);
        lista[i].style.setProperty('--dy', `${n(lista[i].dataset.dy * escala)}px`);
      }
    };
  }

  function pontosFundo(largura, altura, semente) {
    const r = aleatorio(semente);
    let d = '';
    for (let linha = 0; linha < 7; linha++) {
      const fase = r() * 6, amp = 6 + linha * 1.6, base = altura * 0.58 + linha * 6.2;
      for (let x = -largura / 2; x <= largura / 2; x += 3.4) {
        const y = base + Math.sin(x * 0.045 + fase) * amp * (0.6 + 0.4 * Math.cos(x * 0.02));
        d += `M${n(x)} ${n(y - altura / 2)}h.9v.9h-.9z`;
      }
    }
    return `<path d="${d}" fill="rgba(226,164,98,.42)"/>`;
  }

  const ARTES = {
    tela(c) {
      c.p.centrar(32, 62, 16, 0, -10);
      [0, 15, 30].forEach((h, i) => {
        c.solido(arredondado(0, 0, 64, 124, 11), h - 2.5, h, 'rgba(243,201,149,.55)', i === 2 ? c.grad([[0, 'rgba(70,56,44,.7)'], [1, 'rgba(20,16,13,.75)']]) : 'rgba(30,24,19,.5)', 'rgba(255,218,172,.95)', 1);
        c.plano(`<path d="${arredondado(5, 5, 54, 114, 7)}" fill="none" stroke="rgba(255,218,172,.25)" stroke-width=".8"/>${i === 2 ? '<path d="M26 10h12" stroke="rgba(255,218,172,.7)" stroke-width="1.6" stroke-linecap="round"/><path d="M6 6L40 6L6 70Z" fill="rgba(255,240,220,.08)"/>' : ''}`, h);
      });
      c.brilho(64, 0, 30, 46);
      c.brilho(0, 124, 0, 36);
    },
    bateria(c) {
      c.p.centrar(34, 64, 4, 0, -6);
      c.solido(arredondado(0, 0, 68, 128, 13), 0, 8, c.grad(OURO_PAREDE, 0, 0, 1, 0.3), c.grad([[0, '#2a2119'], [1, '#110e0c']]), '#ffd9a6', 1.3);
      c.solido(arredondado(24, -6, 20, 8, 2), 0, 6, '#7a5530', c.grad(OURO_TOPO));
      c.plano(`<path d="${arredondado(7, 7, 54, 114, 8)}" fill="none" stroke="rgba(255,214,160,.35)" stroke-width="1"/><path d="M38 38L24 66H34L29 90L46 60H36L41 38Z" fill="rgba(255,170,80,.18)" stroke="#ffc57c" stroke-width="1.8" stroke-linejoin="round"/>`, 8);
      c.brilho(34, 64, 8, 70);
    },
    conector(c) {
      c.p.centrar(30, 44, 14, 2, -4);
      c.solido(arredondado(0, 0, 60, 88, 14), -28, 0, c.grad(METAL, 0, 0, 1, 0.2), c.grad([[0, '#bfb2a2'], [0.5, '#6f665d'], [1, '#a49686']]), 'rgba(255,255,255,.5)', 0.8);
      c.parede('base', `<path d="${arredondado(7, 6, 46, 17, 8.5)}" fill="#050404" stroke="#d8c7ae" stroke-width="1.1"/><path d="${arredondado(15, 12.5, 30, 4.2, 2)}" fill="#b98d5a"/>`, 60, 88);
      c.plano(`<path d="${arredondado(16, 22, 8, 12, 2)}${arredondado(36, 22, 8, 12, 2)}" fill="#2a241f"/>`);
      c.brilho(30, 88, -14, 50);
    },
    cameras(c) {
      c.p.centrar(64, 32, 8, 0, 0);
      c.solido(arredondado(0, 0, 128, 64, 20), 0, 8, c.grad(OURO_PAREDE, 0, 0, 1, 0.3), c.grad([[0, '#2c241d'], [1, '#100d0b']]), '#e9bd86', 1.1);
      const lente = c.radial([[0, '#3a6fb0'], [0.35, '#13283f'], [0.75, '#05070a'], [1, '#020203']], 0.45, 0.42, 0.6);
      [[34, 32], [94, 32]].forEach(([x, y]) => {
        c.solido(circulo(x, y, 22), 8, 22, c.grad(OURO_PAREDE, 0, 0, 1, 0.5), c.grad(OURO_TOPO), '#6e4c30', 0.8);
        c.plano(`<circle cx="${x}" cy="${y}" r="16.5" fill="#090807"/><circle cx="${x}" cy="${y}" r="12.5" fill="${lente}"/><circle cx="${x}" cy="${y}" r="5.5" fill="rgba(90,150,240,.4)"/><circle cx="${x - 4}" cy="${y - 5}" r="2.6" fill="rgba(255,255,255,.8)"/>`, 22);
        c.brilho(x, y, 22, 40);
      });
      c.plano('<circle cx="64" cy="14" r="3.2" fill="#f3e3c6"/><circle cx="64" cy="50" r="3" fill="#0e0c0b"/>', 8);
    },
    software(c) {
      c.p.centrar(36, 50, 16, 0, -8);
      [0, 15, 30].forEach((h, i) => {
        c.solido(arredondado(0, 0, 72, 100, 10), h - 2.5, h, 'rgba(243,201,149,.5)', i === 2 ? 'rgba(60,48,38,.6)' : 'rgba(30,24,19,.45)', 'rgba(255,218,172,.9)', 1);
      });
      c.plano('<text x="36" y="58" text-anchor="middle" font-family="Outfit,Arial,sans-serif" font-size="22" font-weight="500" fill="#ffd59c">&lt;/&gt;</text>', 30);
      c.brilho(36, 50, 30, 70);
    },
    solda(c) {
      c.p.centrar(60, 60, 0, -6, 6);
      c.solido(arredondado(0, 0, 120, 120, 8), -3, 0, '#2a2018', '#100d0b', 'rgba(217,160,106,.35)', 0.7);
      let grade = '';
      for (let i = 10; i < 120; i += 10) grade += `M${i} 4V116M4 ${i}H116`;
      c.plano(`<path d="${grade}" stroke="rgba(217,160,106,.22)" stroke-width=".6"/>`);
      c.solido(arredondado(36, 36, 48, 48, 4), 0, 8, c.grad(OURO_PAREDE, 0, 0, 1, 0.4), c.grad([[0, '#3a2c20'], [1, '#15100c']]), '#ffd59c', 1.2);
      c.plano(`<path d="${arredondado(44, 44, 32, 32, 3)}" fill="none" stroke="rgba(255,214,160,.5)" stroke-width=".8"/>`, 8);
      const [x, y] = c.p.ponto(66, 50, 8);
      c.bruto(`<path d="M${n(x + 70)} ${n(y - 70)}L${n(x + 9)} ${n(y - 9)}" stroke="#b9ab99" stroke-width="7" stroke-linecap="round"/><path d="M${n(x + 70)} ${n(y - 70)}L${n(x + 26)} ${n(y - 26)}" stroke="#ece2d4" stroke-width="3" stroke-linecap="round"/><path d="M${n(x + 9)} ${n(y - 9)}L${n(x + 1)} ${n(y - 1)}" stroke="#f6c47e" stroke-width="2.2" stroke-linecap="round"/><path d="M${n(x)} ${n(y)}l-12 -3M${n(x)} ${n(y)}l-4 -12M${n(x)} ${n(y)}l-13 7M${n(x)} ${n(y)}l9 -8" stroke="rgba(255,214,150,.8)" stroke-width=".9"/>`);
      c.brilho(66, 50, 8, 60);
      c.brilho(60, 60, 0, 130, 0.5);
    }
  };

  function montarPedestal(el) {
    const p = projecao(0.62, 0.16, -0.5, 0.2, 0, 1);
    const c = desenhista(p);
    const borda = c.grad(OURO_PAREDE, 0, 0, 1, 0.3);
    c.solido(arredondado(0, 0, 100, 100, 16), -18, -8, borda, c.grad([[0, '#3a2b1e'], [1, '#120e0b']]), 'rgba(255,214,160,.9)', 0.9);
    c.solido(arredondado(9, 9, 82, 82, 13), -8, 0, borda, c.grad([[0, '#2c2119'], [0.6, '#100c09'], [1, '#2a1f16']]), '#ffd9a0', 1.1);
    c.plano(`<path d="${arredondado(17, 17, 66, 66, 10)}" fill="none" stroke="rgba(255,206,140,.35)" stroke-width=".8"/>`);
    const caixa = p.caixa([[0, 0], [100, 0], [0, 100], [100, 100]], [-18, 0], 4);
    el.innerHTML = c.svg(caixa);
  }

  function montarArte(el, i) {
    const tipo = el.dataset.arte;
    if (!ARTES[tipo]) return;
    const p = tipo === 'cameras' ? projecao(0.78, 0.3, -0.42, 0.4, 0, 1) : projecao(0.52, 0.3, -0.62, 0.36, 0, 1);
    const c = desenhista(p);
    const caixa = { x: -100, y: -60, w: 200, h: 120 };
    c.bruto(`<g transform="translate(0 18)">${pontosFundo(200, 70, 17 + i)}</g>`);
    ARTES[tipo](c);
    el.innerHTML = c.svg(caixa) + pontosPercentuais(c, caixa);
  }

  class Chao {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.faixa = canvas.dataset.ondas === 'faixa';
      this.visivel = !temObservador;
      this.forca = 0;
      this.px = -9999;
      this.semente = Math.random() * 10;
      this.w = 0;
      this.corOuro = rgba(CORES.ouro, 1);
      this.corLinha = rgba(CORES.creme, 0.64);
      this.corLinhaOuro = rgba(CORES.ouro, 0.5);
      this.corLinhaMovel = rgba(CORES.ouro, 0.27);
      this.corBrilho = rgba(CORES.brilho, 1);
    }
    medir() {
      const w = this.canvas.offsetWidth, h = this.canvas.offsetHeight;
      if (!w || !h) return;
      const dpr = densidade();
      this.w = w; this.h = h; this.dpr = dpr;
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.palco = modo === 'palco';
      this.apagar = null;
      if (!this.luz) {
        const l = document.createElement('canvas');
        l.width = l.height = 64;
        const g = l.getContext('2d');
        const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        r.addColorStop(0, rgba(CORES.brilho, 0.9));
        r.addColorStop(0.35, rgba(CORES.ouro, 0.35));
        r.addColorStop(1, rgba(CORES.ouro, 0));
        g.fillStyle = r;
        g.fillRect(0, 0, 64, 64);
        this.luz = l;
      }
    }
    interagir(x, y, retangulo) {
      if (!retangulo) return;
      const dentro = y > retangulo.top - 220 && y < retangulo.bottom + 40;
      this.alvoForca = dentro ? 1 : 0;
      this.px = x - retangulo.left;
    }
    desenhar(t, energia) {
      if (!this.w) this.medir();
      if (!this.w) return;
      const { ctx, w, h } = this;
      this.forca += ((this.alvoForca || 0) - this.forca) * 0.06;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const tt = t + this.semente;
      const impulso = this.forca * (1 + energia);
      const px = this.px;
      const bump = x => {
        if (impulso < 0.01) return 0;
        const d = (x - px) / 130;
        return impulso * Math.exp(-d * d) * (26 + 8 * Math.sin((x - px) * 0.05 - t * 5));
      };
      if (this.faixa) {
        this.pontos(ctx, w, h, tt, bump, 0.0, 1.02, x => h * (0.55 - 0.3 * Math.sin((x / w) * 3.4 + 0.6 + tt * 0.18)), h * 0.16, 0.7, 0.6);
        return;
      }
      const palco = this.palco;
      const centro = x => {
        const v = x / w;
        const crista = Math.exp(-Math.pow((v - 0.86) / 0.14, 2));
        return h * (0.8 - 0.26 * crista + 0.03 * Math.sin(v * 8 + tt * 0.5));
      };
      const largura = x => {
        const v = x / w;
        const no = 0.22 + 0.03 * Math.sin(tt * 0.2);
        return h * (0.035 + 0.12 * Math.min(1, Math.abs(v - no) * 4.5)) * (1 + 0.15 * Math.sin(v * 6 + tt * 0.4));
      };
      this.linhas(ctx, w, h, tt, bump, palco ? 0.66 : 1.02, palco, centro, largura);
      this.pontos(ctx, w, h, tt, bump, palco ? 0.4 : -0.02, 1.02, centro, largura, 0.86, 1);
    }
    linhas(ctx, w, h, t, bump, fim, palco, centro, largura) {
      const total = Math.round(12 + 26 * detalhe);
      const passo = Math.max(7, w / (110 + 70 * detalhe));
      const xf = w * fim;
      const cols = Math.min(MAX_COLUNAS, Math.ceil((xf + 10) / passo) + 2);
      const { X, Y0, C, S } = BUF;
      for (let j = 0; j < cols; j++) {
        const x = -10 + j * passo;
        const a = (x / w) * 3 - t * 0.3;
        const l = largura(x) * 2;
        X[j] = x; Y0[j] = centro(x) - bump(x) * 0.8; C[j] = l * Math.cos(a); S[j] = l * Math.sin(a);
      }
      const meio = palco ? Math.round(cols * 0.72) : cols - 1;
      ctx.lineWidth = 0.7;
      const trecho = (j0, j1, cor) => {
        ctx.strokeStyle = cor;
        ctx.beginPath();
        for (let i = 0; i < total; i++) {
          const u = i / (total - 1) - 0.5;
          const cb = u * Math.cos(u * 0.9), sb = u * Math.sin(u * 0.9);
          ctx.moveTo(X[j0], Y0[j0] + C[j0] * cb - S[j0] * sb);
          for (let j = j0 + 1; j <= j1; j++) ctx.lineTo(X[j], Y0[j] + C[j] * cb - S[j] * sb);
        }
        ctx.stroke();
      };
      if (!palco) { trecho(0, cols - 1, this.corLinhaMovel); return; }
      trecho(0, meio, this.corLinha);
      trecho(meio, cols - 1, this.corLinhaOuro);
      if (!this.apagar) {
        this.apagar = ctx.createLinearGradient(xf * 0.62, 0, xf, 0);
        this.apagar.addColorStop(0, 'rgba(0,0,0,0)');
        this.apagar.addColorStop(1, 'rgba(0,0,0,1)');
      }
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = this.apagar;
      ctx.fillRect(xf * 0.62, 0, xf * 0.38 + passo * 2, h);
      ctx.globalCompositeOperation = 'source-over';
    }
    pontos(ctx, w, h, t, bump, inicio, fim, centroDe, espessura, posCrista, forcaLuz) {
      const fileiras = Math.round(10 + 22 * detalhe);
      const passo = Math.max(4, w / (150 + 190 * detalhe));
      const x0 = w * inicio, x1 = w * fim;
      const cols = Math.min(MAX_COLUNAS, Math.floor((x1 - x0) / passo) + 1);
      const funcao = typeof espessura === 'function';
      const { X, Y0, C, S, K, A } = BUF;
      for (let j = 0; j < cols; j++) {
        const x = x0 + j * passo, v = x / w;
        const e = (funcao ? espessura(x) * 1.25 : espessura) * 2;
        const ang = v * 5.4 - t * 0.45;
        const d = (v - posCrista) / 0.1;
        X[j] = x; Y0[j] = centroDe(x) - bump(x);
        C[j] = e * 0.65 * Math.cos(ang); S[j] = e * 0.65 * Math.sin(ang); K[j] = e * 0.35;
        A[j] = (0.4 + 0.6 * Math.exp(-d * d) * forcaLuz) * limitar((x - x0) / (w * 0.16));
      }
      const n = [0, 0, 0, 0];
      let cristaX = 0, cristaY = h;
      for (let f = 0; f < fileiras; f++) {
        const u = f / (fileiras - 1), du = u - 0.5;
        const borda = 1 - Math.abs(du) * 1.5;
        const cb = Math.cos(u * 0.8), sb = Math.sin(u * 0.8);
        for (let j = 0; j < cols; j++) {
          const a = A[j] * borda;
          if (a < 0.05) continue;
          const y = Y0[j] + du * (K[j] + C[j] * cb - S[j] * sb);
          const b = a > 0.62 ? 3 : a > 0.38 ? 2 : a > 0.2 ? 1 : 0;
          const lista = BALDES[b];
          if (n[b] >= lista.length) continue;
          lista[n[b]++] = X[j]; lista[n[b]++] = y;
          if (b === 3 && y < cristaY) { cristaY = y; cristaX = X[j]; }
        }
      }
      for (let b = 0; b < 4; b++) {
        if (!n[b]) continue;
        const lista = BALDES[b], s = b === 3 ? 2 : 1.5;
        ctx.globalAlpha = ALFAS_PONTOS[b];
        ctx.fillStyle = b === 3 ? this.corBrilho : this.corOuro;
        ctx.beginPath();
        for (let i = 0; i < n[b]; i += 2) ctx.rect(lista[i], lista[i + 1], s, s);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (forcaLuz > 0.8 && cristaY < h) {
        ctx.globalAlpha = 0.7;
        ctx.drawImage(this.luz, cristaX - 70, cristaY - 50, 140, 100);
        ctx.globalAlpha = 1;
      }
    }
  }

  const MAX_COLUNAS = 640;
  const BUF = { X: new Float32Array(MAX_COLUNAS), Y0: new Float32Array(MAX_COLUNAS), C: new Float32Array(MAX_COLUNAS), S: new Float32Array(MAX_COLUNAS), K: new Float32Array(MAX_COLUNAS), A: new Float32Array(MAX_COLUNAS) };
  const BALDES = [0, 0, 0, 0].map(() => new Float32Array(24000));
  const ALFAS_PONTOS = [0.3, 0.5, 0.75, 1];

  let modo = 'movel';
  const lerModo = () => (getComputedStyle(raiz).getPropertyValue('--modo').trim() || 'movel');
  const animados = [];
  const chaos = [];
  const medidores = [];
  let toquePendente = null;
  let celAbertura = null;
  let celFinal = null;
  let nucleoCanvas = null;
  const medidas = { vh: window.innerHeight, cenaTopo: 0, vagaTopo: 0, vagaAltura: 1, finalTopo: 0, finalAltura: 1 };

  const cena = document.getElementById('cena');
  const palcoAbertura = document.getElementById('palco-abertura');
  const vagaAbertura = document.getElementById('vaga-abertura');
  const elAbertura = document.getElementById('celular-abertura');
  const elFinal = document.getElementById('celular-final');
  const aneisAbertura = palcoAbertura ? palcoAbertura.querySelector('.aneis') : null;

  function topoDocumento(el) {
    const r = el.getBoundingClientRect();
    return r.top + (window.pageYOffset || raiz.scrollTop);
  }

  function medir() {
    modo = lerModo();
    if (elAbertura && palcoAbertura && vagaAbertura) {
      const destino = modo === 'palco' ? palcoAbertura : vagaAbertura;
      if (elAbertura.parentNode !== destino) {
        if (aneisAbertura) destino.appendChild(aneisAbertura);
        destino.appendChild(elAbertura);
      }
    }
    medidas.vh = window.innerHeight;
    if (cena) medidas.cenaTopo = topoDocumento(cena);
    if (vagaAbertura && modo !== 'palco') {
      medidas.vagaTopo = topoDocumento(vagaAbertura);
      medidas.vagaAltura = vagaAbertura.offsetHeight || 1;
    }
    if (elFinal) {
      const vaga = elFinal.parentNode;
      medidas.finalTopo = topoDocumento(vaga);
      medidas.finalAltura = vaga.offsetHeight || 1;
    }
    animados.forEach(a => a.medir());
    medidores.forEach(f => f());
    agendar();
  }

  function calcularAlvos() {
    const y = window.pageYOffset || raiz.scrollTop;
    const vh = medidas.vh;
    if (celAbertura) {
      const a = celAbertura.alvo;
      if (modo === 'palco') {
        const u = (y - medidas.cenaTopo) / vh;
        if (u <= 1) {
          const k = suave(limitar(u));
          a.e = misturar(0.86, 1, k);
          a.escala = misturar(1, 0.95, k);
          a.y = misturar(0, 2, k);
          a.setas = limitar((u - 0.55) / 0.4);
          a.vidros = 1 - limitar((u - 0.15) / 0.55);
        } else {
          const k = suave(limitar(u - 1));
          a.e = misturar(1, 0.06, k);
          a.escala = misturar(0.95, 1, k);
          a.y = misturar(2, 0, k);
          a.setas = 1 - limitar((u - 1) / 0.35);
          a.vidros = 0;
        }
      } else {
        const v = limitar((vh - (medidas.vagaTopo - y)) / (vh + medidas.vagaAltura));
        a.e = 0.12 + 0.88 * Math.sin(v * Math.PI);
        a.escala = 1;
        a.setas = 0;
        a.vidros = limitar(1.4 - v * 1.4);
      }
    }
    if (celFinal) {
      const w = limitar((vh - (medidas.finalTopo - y)) / (vh * (modo === 'palco' ? 0.9 : 0.75)));
      celFinal.alvo.e = 0.6 * (1 - saida(w));
      celFinal.alvo.vidros = 1 - w;
    }
  }

  let rafId = 0;
  let ultimo = 0;
  let ultimoQuadro = 0;
  let energia = 0;
  let ultimoScroll = 0;
  let mediaCusto = 0;
  let amostras = 0;
  let mediaQuadro = 16.7;
  const inicio = performance.now();
  const intervaloBase = 1000 / (aparelhoFraco ? 30 : 60);
  let intervalo = intervaloBase;

  function agendar() {
    if (!rafId) rafId = requestAnimationFrame(quadro);
  }

  function aproximar(cel, fator) {
    let mexeu = false;
    ['e', 'escala', 'setas', 'vidros', 'y'].forEach(k => {
      const d = cel.alvo[k] - cel.atual[k];
      if (Math.abs(d) > 0.0008) { cel.atual[k] += d * fator; mexeu = true; } else cel.atual[k] = cel.alvo[k];
    });
    aplicarCelular(cel);
    return mexeu;
  }

  function quadro(agora) {
    rafId = 0;
    if (toquePendente) {
      const [px, py] = toquePendente;
      toquePendente = null;
      chaos.forEach(c => { if (c.visivel) c.interagir(px, py, c.canvas.getBoundingClientRect()); });
    }
    const bruto = agora - (ultimoQuadro || agora);
    if (bruto > 0 && bruto < 250) mediaQuadro = mediaQuadro * 0.92 + bruto * 0.08;
    const dt = Math.min(64, bruto);
    ultimoQuadro = agora;
    calcularAlvos();
    const fator = reduzido ? 1 : 1 - Math.pow(0.84, dt / 16.7);
    let continuar = false;
    if (celAbertura && aproximar(celAbertura, fator)) continuar = true;
    if (celFinal && aproximar(celFinal, fator)) continuar = true;
    const y = window.pageYOffset || raiz.scrollTop;
    energia = Math.min(1.5, energia * 0.92 + Math.abs(y - ultimoScroll) * 0.004);
    ultimoScroll = y;
    const visiveis = animados.filter(a => a.visivel);
    if (visiveis.length && !document.hidden && !reduzido) {
      continuar = true;
      if (agora - ultimo >= intervalo - 2) {
        ultimo = agora;
        const t = (agora - inicio) / 1000;
        const c0 = performance.now();
        visiveis.forEach(a => a.desenhar(t, energia));
        governar(performance.now() - c0);
      }
    }
    if (continuar) agendar();
  }

  function governar(custo) {
    mediaCusto = mediaCusto * 0.95 + custo * 0.05;
    if (++amostras < 45) return;
    amostras = 0;
    if (mediaCusto > 8 || mediaQuadro > 30) {
      if (detalhe > 0.3) detalhe = Math.max(0.3, detalhe - 0.2);
      else intervalo = Math.min(66, intervalo * 1.4);
    } else if (mediaCusto < 3.5 && mediaQuadro < 20) {
      if (intervalo > intervaloBase) intervalo = Math.max(intervaloBase, intervalo / 1.25);
      else if (detalhe < 1 && !aparelhoFraco) detalhe = Math.min(1, detalhe + 0.1);
    }
  }

  function desenharEstatico() {
    if (!reduzido) return;
    animados.forEach(a => a.desenhar(2.4, 0));
  }

  function observarVisibilidade() {
    if (!temObservador) return;
    const io = new IntersectionObserver(entradas => {
      entradas.forEach(en => {
        const alvo = animados.find(a => a.canvas === en.target);
        if (alvo) alvo.visivel = en.isIntersecting;
      });
      agendar();
    }, { rootMargin: '80px 0px' });
    animados.forEach(a => io.observe(a.canvas));

    const secoes = Array.prototype.slice.call(document.querySelectorAll('[data-secao]'));
    const trilho = document.querySelector('.trilho');
    const itens = trilho ? trilho.querySelectorAll('.trilho-lista a') : [];
    const mapa = { 1: 0, 2: 1, 3: 2, 6: 3 };
    const ioSecoes = new IntersectionObserver(entradas => {
      entradas.forEach(en => {
        en.target.classList.toggle('fora', !en.isIntersecting);
      });
    }, { rootMargin: '60px 0px' });
    secoes.forEach(s => ioSecoes.observe(s));
    const ioAtual = new IntersectionObserver(entradas => {
      entradas.forEach(en => {
        if (!en.isIntersecting) return;
        const n = +en.target.dataset.secao;
        if (trilho) trilho.classList.toggle('visivel', n <= 3);
        for (let i = 0; i < itens.length; i++) itens[i].classList.toggle('ativo', mapa[n] === i);
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    secoes.forEach(s => ioAtual.observe(s));
  }

  function prepararInteracao() {
    const mover = (x, y) => {
      toquePendente = [x, y];
      agendar();
    };
    window.addEventListener('pointermove', e => mover(e.clientX, e.clientY), { passive: true });
    window.addEventListener('touchmove', e => { const t = e.touches[0]; if (t) mover(t.clientX, t.clientY); }, { passive: true });
    window.addEventListener('touchstart', e => { const t = e.touches[0]; if (t) mover(t.clientX, t.clientY); }, { passive: true });
    window.addEventListener('scroll', agendar, { passive: true });
  }

  function prepararMenu() {
    const botao = document.querySelector('.hamburguer');
    const menu = document.getElementById('menu');
    if (!botao || !menu) return;
    const alternar = abrir => {
      corpo.classList.toggle('menu-aberto', abrir);
      botao.setAttribute('aria-expanded', abrir ? 'true' : 'false');
      botao.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
      menu.setAttribute('aria-hidden', abrir ? 'false' : 'true');
      corpo.style.overflow = abrir ? 'hidden' : '';
    };
    botao.addEventListener('click', () => alternar(!corpo.classList.contains('menu-aberto')));
    menu.addEventListener('click', e => { if (e.target.closest('a')) alternar(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') alternar(false); });
  }

  function prepararCarrossel() {
    const raizC = document.getElementById('carrossel');
    if (!raizC) return;
    const cartoes = raizC.querySelectorAll('.depoimento');
    const pontos = raizC.querySelectorAll('.carrossel-pontos button');
    const total = cartoes.length;
    let atual = 1;
    let timer = 0;
    const mostrar = i => {
      atual = (i + total) % total;
      for (let k = 0; k < total; k++) {
        let pos = k - atual;
        if (pos > total / 2) pos -= total;
        if (pos < -total / 2) pos += total;
        cartoes[k].setAttribute('data-pos', pos);
        cartoes[k].setAttribute('aria-hidden', pos === 0 ? 'false' : 'true');
      }
      for (let k = 0; k < pontos.length; k++) pontos[k].setAttribute('aria-selected', k === atual ? 'true' : 'false');
    };
    const reiniciar = () => {
      clearInterval(timer);
      if (!reduzido) timer = setInterval(() => { if (!document.hidden && !raizC.closest('.fora')) mostrar(atual + 1); }, CONFIG.autoplayAvaliacoes);
    };
    raizC.querySelector('.anterior').addEventListener('click', () => { mostrar(atual - 1); reiniciar(); });
    raizC.querySelector('.proximo').addEventListener('click', () => { mostrar(atual + 1); reiniciar(); });
    Array.prototype.forEach.call(pontos, (p, i) => p.addEventListener('click', () => { mostrar(i); reiniciar(); }));
    let x0 = null;
    const pista = raizC.querySelector('.carrossel-pista');
    pista.addEventListener('pointerdown', e => { x0 = e.clientX; }, { passive: true });
    pista.addEventListener('pointerup', e => {
      if (x0 === null) return;
      const d = e.clientX - x0;
      x0 = null;
      if (Math.abs(d) > 40) { mostrar(atual + (d < 0 ? 1 : -1)); reiniciar(); }
    }, { passive: true });
    pista.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    pista.addEventListener('touchend', e => {
      if (x0 === null) return;
      const d = e.changedTouches[0].clientX - x0;
      x0 = null;
      if (Math.abs(d) > 40) { mostrar(atual + (d < 0 ? 1 : -1)); reiniciar(); }
    }, { passive: true });
    raizC.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { mostrar(atual - 1); reiniciar(); }
      if (e.key === 'ArrowRight') { mostrar(atual + 1); reiniciar(); }
    });
    raizC.addEventListener('mouseenter', () => clearInterval(timer));
    raizC.addEventListener('mouseleave', reiniciar);
    mostrar(atual);
    reiniciar();
  }

  function linkWhatsapp(texto) {
    return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`;
  }

  function prepararFormulario() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-whatsapp]'), a => { a.href = linkWhatsapp(CONFIG.saudacao); });
    const form = document.getElementById('formulario');
    if (!form) return;
    const aviso = form.querySelector('.formulario-aviso');
    form.addEventListener('input', e => { const campo = e.target.closest('.campo'); if (campo) campo.classList.remove('invalido'); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      let primeiro = null;
      Array.prototype.forEach.call(form.querySelectorAll('[required]'), el => {
        const ok = el.value.trim() !== '' && (el.name !== 'whatsapp' || el.value.replace(/\D/g, '').length >= 10);
        el.closest('.campo').classList.toggle('invalido', !ok);
        if (!ok && !primeiro) primeiro = el;
      });
      const email = form.elements.email;
      if (email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
        email.closest('.campo').classList.add('invalido');
        if (!primeiro) primeiro = email;
      }
      if (primeiro) {
        aviso.textContent = 'Confira os campos destacados.';
        primeiro.focus();
        return;
      }
      const d = form.elements;
      const linhas = [CONFIG.saudacao, '', `Nome: ${d.nome.value.trim()}`, `WhatsApp: ${d.whatsapp.value.trim()}`];
      if (d.email.value.trim()) linhas.push(`E-mail: ${d.email.value.trim()}`);
      linhas.push(`Aparelho: ${d.modelo.value}`, `Problema: ${d.problema.value.trim()}`);
      aviso.textContent = 'Abrindo o WhatsApp…';
      window.open(linkWhatsapp(linhas.join('\n')), '_blank', 'noopener');
    });
  }

  function iniciar() {
    const ano = document.querySelector('[data-ano]');
    if (ano) ano.textContent = new Date().getFullYear();
    modo = lerModo();
    if (elAbertura) {
      celAbertura = montarCelular(elAbertura);
      if (celAbertura.tela) animados.push(celAbertura.tela);
    }
    if (elFinal) {
      celFinal = montarCelular(elFinal);
      celFinal.atual.e = 0.6;
      celFinal.alvo.e = 0.6;
      if (celFinal.tela) animados.push(celFinal.tela);
    }
    const nucleo = document.getElementById('nucleo');
    if (nucleo) {
      nucleoCanvas = montarNucleo(nucleo);
      animados.push(nucleoCanvas);
    }
    Array.prototype.forEach.call(document.querySelectorAll('[data-arte]'), montarArte);
    Array.prototype.forEach.call(document.querySelectorAll('.pedestal-base'), montarPedestal);
    Array.prototype.forEach.call(document.querySelectorAll('canvas[data-ondas]'), c => {
      const chao = new Chao(c);
      chaos.push(chao);
      animados.push(chao);
    });
    prepararMenu();
    prepararCarrossel();
    prepararFormulario();
    prepararInteracao();
    observarVisibilidade();
    medir();
    calcularAlvos();
    if (reduzido) {
      [celAbertura, celFinal].forEach(c => { if (c) { Object.assign(c.atual, c.alvo); aplicarCelular(c); } });
      desenharEstatico();
    } else {
      [celAbertura, celFinal].forEach(c => { if (c) aplicarCelular(c); });
    }
    requestAnimationFrame(() => raiz.classList.add('pronto'));
    let espera = 0;
    window.addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(() => { medir(); desenharEstatico(); }, 150); }, { passive: true });
    window.addEventListener('load', medir);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(medir);
    document.addEventListener('visibilitychange', agendar);
  }

  iniciar();
})();

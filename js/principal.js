(() => {
  'use strict';

  const CONFIG = {
    whatsapp: '5500000000000',
    saudacao: 'Olá, RNCWEB! Gostaria de solicitar um orçamento.',
    autoplayAvaliacoes: 6500
  };

  const PASTA = 'imagens/';

  const CAIXA_PALCO = { x: 540, y: 85, w: 630, h: 775 };
  const EXPLODIDO = { img: 'celular-explodido', x: 549, y: 96, w: 610, h: 736, brilho: { img: 'brilho-tela-1', x: 21, y: 18, w: 572, h: 282 } };
  const PECAS = [
    { img: 'peca-carcaca', x: 611, y: 660, w: 513, h: 189, a: [624, 645, 0.98], c: [611, 660, 1] },
    { img: 'peca-placa', x: 606, y: 553, w: 498, h: 139, a: [604, 547, 1.02], c: [640, 684, 0.86], some: true },
    { img: 'peca-bateria', x: 644, y: 455, w: 422, h: 109, a: [680, 449, 0.92], c: [690, 694, 0.8], some: true },
    { img: 'peca-cameras', x: 735, y: 314, w: 351, h: 117, a: [868, 318, 0.78], c: [905, 676, 0.74], some: true },
    { img: 'peca-tela', x: 564, y: 93, w: 588, h: 245, a: [556, 108, 1.03, 1.3], c: [612, 652, 0.874, 0.74], brilho: { img: 'brilho-tela-2', x: 28, y: 13, w: 542, h: 217 } }
  ];
  const FINAL = {
    caixa: { x: 551, y: 111, w: 433, h: 467 },
    corpo: { img: 'celular-corpo', x: 551, y: 111, w: 433, h: 467 },
    tela: { img: 'celular-tela', x: 551, y: 111, w: 433, h: 467, brilho: { img: 'brilho-tela-6', x: 0, y: 0, w: 433, h: 464 } }
  };

  const ONDAS = {
    palco: { placas: [1, 2], y0: 700, mascara: 1 },
    3: { placas: [3], y0: 740, mascara: 3 },
    4: { placas: [4], y0: 700, mascara: 4 },
    5: { placas: [5], y0: 560, mascara: 5 },
    6: { placas: [6], y0: 600, mascara: 6 },
    movel: { imagem: 'ondas-movel' }
  };

  const raiz = document.documentElement;
  const corpo = document.body;
  const reduzido = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const aparelhoFraco = (navigator.deviceMemory || 4) <= 3 || (navigator.hardwareConcurrency || 4) <= 4;
  const temObservador = 'IntersectionObserver' in window;

  const limitar = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const faixa = (v, a, b) => limitar((v - a) / (b - a));
  const misturar = (a, b, t) => a + (b - a) * t;
  const suave = t => t * t * (3 - 2 * t);
  const saida = t => 1 - Math.pow(1 - t, 3);
  const pct = (v, total) => (v / total) * 100 + '%';
  const lerModo = () => (getComputedStyle(raiz).getPropertyValue('--modo').trim() || 'movel');
  const lista = sel => Array.prototype.slice.call(document.querySelectorAll(sel));

  raiz.classList.add('js');
  if (aparelhoFraco) raiz.classList.add('leve');
  if (!reduzido) raiz.classList.add('movimento');

  let modo = lerModo();
  let vh = window.innerHeight;
  let tempo = 0;

  function novaCamada(caixa, d, classe) {
    const el = document.createElement('div');
    el.className = 'camada' + (classe ? ' ' + classe : '');
    el.style.left = pct(d.x - caixa.x, caixa.w);
    el.style.top = pct(d.y - caixa.y, caixa.h);
    el.style.width = pct(d.w, caixa.w);
    el.style.height = pct(d.h, caixa.h);
    const img = new Image();
    img.alt = '';
    img.decoding = 'async';
    img.src = PASTA + d.img + '.webp';
    el.appendChild(img);
    if (d.brilho) {
      const b = document.createElement('span');
      const m = 'url(' + PASTA + d.brilho.img + '.webp)';
      b.className = 'brilho-tela';
      b.style.left = pct(d.brilho.x, d.w);
      b.style.top = pct(d.brilho.y, d.h);
      b.style.width = pct(d.brilho.w, d.w);
      b.style.height = pct(d.brilho.h, d.h);
      b.style.webkitMaskImage = m;
      b.style.maskImage = m;
      b.appendChild(document.createElement('i'));
      el.appendChild(b);
    }
    return el;
  }

  class Celular {
    constructor(el, caixa) {
      this.el = el;
      this.caixa = caixa;
      this.camadas = [];
      this.cache = [];
      this.k = 1;
    }
    adicionar(d, classe) {
      const c = novaCamada(this.caixa, d, classe);
      this.el.appendChild(c);
      this.camadas.push({ el: c, d });
      this.cache.push('');
      return this.camadas.length - 1;
    }
    medir() {
      this.k = (this.el.clientWidth || 1) / this.caixa.w;
      this.cache = this.cache.map(() => '');
    }
    pose(i, x, y, sx, sy, o) {
      const c = this.camadas[i];
      const t = 'translate3d(' + ((x - c.d.x) * this.k).toFixed(2) + 'px,' + ((y - c.d.y) * this.k).toFixed(2) + 'px,0) scale(' + sx.toFixed(4) + ',' + sy.toFixed(4) + ')';
      const op = o.toFixed(3);
      if (this.cache[i] === t + op) return;
      this.cache[i] = t + op;
      c.el.style.transform = t;
      c.el.style.opacity = op;
      c.el.style.visibility = o < 0.004 ? 'hidden' : '';
    }
  }

  function poseExplosao(cel, base, ab, bc, opacidade, flutua) {
    for (let i = 0; i < PECAS.length; i++) {
      const d = PECAS[i];
      const A = d.a;
      const C = d.c;
      let x = misturar(A[0], d.x, ab);
      let y = misturar(A[1], d.y, ab);
      let sx = misturar(A[2], 1, ab);
      let sy = misturar(A[3] || A[2], 1, ab);
      x = misturar(x, C[0], bc);
      y = misturar(y, C[1], bc);
      sx = misturar(sx, C[2], bc);
      sy = misturar(sy, C[3] || C[2], bc);
      y += Math.sin(tempo * 0.0009 + i * 1.3) * 3.2 * flutua * (1 - bc);
      let o = opacidade;
      if (d.some) o *= 1 - faixa(bc, 0.72, 0.98);
      cel.pose(base + i, x, y, sx, sy, o);
    }
  }

  const estilos = new Map();
  function estilo(el, op, y) {
    const chave = op.toFixed(3) + '|' + y.toFixed(1);
    if (estilos.get(el) === chave) return;
    estilos.set(el, chave);
    el.style.opacity = op > 0.999 ? '' : op.toFixed(3);
    el.style.transform = Math.abs(y) > 0.05 ? 'translate3d(0,' + y.toFixed(1) + 'px,0)' : '';
    el.style.visibility = op < 0.004 ? 'hidden' : '';
  }

  const palco = {
    cena: document.getElementById('cena'),
    s3: document.getElementById('servicos'),
    cel: null,
    explodido: 0,
    pecas: 1,
    p: 0,
    placa2: document.querySelector('.placa-2'),
    s1: lista('.s1 .painel, .s1 .chamadas, .s1 .explore'),
    s2: lista('.s2 .painel'),
    s2chamadas: lista('.s2 .chamadas')
  };
  const moveis = { abertura: null, desmontagem: null };
  const final = { cel: null, el: document.querySelector('[data-celular="final"]'), e: 0, encaixado: false };

  function montarCelulares() {
    lista('[data-celular]').forEach(el => { el.textContent = ''; });
    palco.cel = moveis.abertura = moveis.desmontagem = final.cel = null;
    if (modo === 'palco') {
      const el = document.querySelector('[data-celular="palco"]');
      if (el) {
        const cel = new Celular(el, CAIXA_PALCO);
        palco.explodido = cel.adicionar(EXPLODIDO, 'camada-explodida');
        palco.pecas = cel.camadas.length;
        PECAS.forEach(d => cel.adicionar(d));
        palco.cel = cel;
      }
    } else {
      const a = document.querySelector('[data-celular="abertura"]');
      if (a) {
        moveis.abertura = new Celular(a, CAIXA_PALCO);
        moveis.abertura.adicionar(EXPLODIDO, 'camada-explodida');
      }
      const d = document.querySelector('[data-celular="desmontagem"]');
      if (d) {
        moveis.desmontagem = new Celular(d, CAIXA_PALCO);
        PECAS.forEach(p => moveis.desmontagem.adicionar(p));
      }
    }
    if (final.el) {
      final.cel = new Celular(final.el, FINAL.caixa);
      final.cel.adicionar(FINAL.corpo, 'camada-corpo');
      final.cel.adicionar(FINAL.tela, 'camada-tela');
    }
    celulares().forEach(c => c.medir());
  }

  const celulares = () => [palco.cel, moveis.abertura, moveis.desmontagem, final.cel].filter(Boolean);

  function progressoPalco() {
    if (!palco.cena) return 0;
    const r = palco.cena.getBoundingClientRect();
    return limitar(-r.top / Math.max(1, r.height - vh));
  }

  function desenharPalco() {
    const p = palco.p;
    const cel = palco.cel;
    if (cel) {
      const fe = faixa(p, 0.1, 0.22);
      cel.pose(palco.explodido, EXPLODIDO.x, EXPLODIDO.y + Math.sin(tempo * 0.0008) * 3.5 - fe * 14, 1, 1, 1 - fe);
      poseExplosao(cel, palco.pecas, suave(faixa(p, 0.12, 0.42)), suave(faixa(p, 0.64, 0.9)), faixa(p, 0.08, 0.2), 1);
    }
    if (palco.placa2) palco.placa2.style.opacity = faixa(p, 0.14, 0.36).toFixed(3);
    const sai1 = faixa(p, 0.06, 0.2);
    palco.s1.forEach((el, i) => estilo(el, 1 - faixa(p, 0.06 + i * 0.02, 0.18 + i * 0.02), -sai1 * 40));
    const entra2 = saida(faixa(p, 0.28, 0.44));
    palco.s2.forEach(el => estilo(el, entra2, (1 - entra2) * 46));
    const ch = saida(faixa(p, 0.3, 0.46)) * (1 - faixa(p, 0.62, 0.74));
    palco.s2chamadas.forEach(el => estilo(el, ch, (1 - ch) * 18));
    ondasPalco.mistura = faixa(p, 0.14, 0.36);
  }

  function visivelNaTela(el) {
    const r = el.getBoundingClientRect();
    return r.bottom > -60 && r.top < vh + 60 ? r : null;
  }

  function desenharMoveis() {
    const d = moveis.desmontagem;
    const rd = d && visivelNaTela(d.el);
    if (rd) {
      const q = suave(faixa((vh - rd.top) / (vh * 0.9), 0.15, 1));
      poseExplosao(d, 0, q, 0, 1, q);
    }
    const a = moveis.abertura;
    if (a && visivelNaTela(a.el)) a.pose(0, EXPLODIDO.x, EXPLODIDO.y + Math.sin(tempo * 0.0008) * 3.5, 1, 1, 1);
  }

  function progressoFinal() {
    if (!final.el) return 0;
    if (modo === 'palco') {
      const r = final.el.closest('.secao').getBoundingClientRect();
      return limitar(1 - r.top / vh);
    }
    const r = final.el.getBoundingClientRect();
    return faixa((vh - r.top) / (vh * 0.85), 0.05, 1);
  }

  function desenharFinal() {
    const cel = final.cel;
    if (!cel) return;
    const e = final.e;
    const sa = saida(faixa(e, 0, 0.62));
    const sb = saida(faixa(e, 0.3, 0.94));
    const flut = Math.sin(tempo * 0.0007) * 3 * sb;
    cel.pose(0, FINAL.corpo.x, FINAL.corpo.y + (1 - sa) * 110 + flut, 1, 1, faixa(e, 0, 0.32));
    const s = 1 + (1 - sb) * 0.07;
    cel.pose(1, FINAL.tela.x + (1 - sb) * 30, FINAL.tela.y - (1 - sb) * 170 + flut, s, s, faixa(e, 0.18, 0.48));
    const enc = e > 0.93;
    if (enc !== final.encaixado) {
      final.encaixado = enc;
      final.el.classList.toggle('encaixado', enc);
    }
  }

  const revelar = [];
  function prepararRevelar() {
    const seletor = '.painel>*, .servicos .sobretitulo, .servicos-titulo, .cartoes>li, .numeros>li, .como-cabeca, .como-passos>li, .etapa, .hexagonos>li, .carrossel, .numeros-painel>li, .vantagens>li, .formulario, .infos>li, .encerramento>*, .rodape, .nucleo, .vaga-final';
    lista('.secao').forEach(s => revelar.push({
      el: s,
      palco: s.classList.contains('s1') || s.classList.contains('s2'),
      itens: Array.prototype.slice.call(s.querySelectorAll(seletor)),
      visivel: true
    }));
  }

  function desenharRevelar() {
    if (reduzido) return;
    revelar.forEach(s => {
      if (!s.visivel) return;
      if (modo === 'palco') {
        if (s.palco) return;
        const e = limitar(1 - s.el.getBoundingClientRect().top / vh);
        for (let i = 0; i < s.itens.length; i++) {
          const f = saida(faixa(e, 0.16 + i * 0.02, 0.58 + i * 0.02));
          estilo(s.itens[i], f, (1 - f) * 34);
        }
      } else {
        for (let i = 0; i < s.itens.length; i++) {
          const f = saida(faixa((vh - s.itens[i].getBoundingClientRect().top) / (vh * 0.42), 0.04, 1));
          estilo(s.itens[i], f, (1 - f) * 30);
        }
      }
    });
  }

  function limparRevelar() {
    estilos.forEach((v, el) => { el.style.opacity = ''; el.style.transform = ''; el.style.visibility = ''; });
    estilos.clear();
  }

  const trilho = { el: document.querySelector('.trilho'), fases: lista('.trilho-fase'), atual: -1, visivel: null };
  const cabecalho = { el: document.querySelector('.cabecalho'), compacto: null };
  function marcarTrilho(i) {
    if (trilho.atual === i) return;
    trilho.atual = i;
    trilho.fases.forEach((f, k) => f.classList.toggle('atual', k === i));
  }
  function compactarCabecalho(v) {
    if (!cabecalho.el || cabecalho.compacto === v) return;
    cabecalho.compacto = v;
    cabecalho.el.classList.toggle('compacto', v);
  }
  function mostrarTrilho(v) {
    if (!trilho.el || trilho.visivel === v) return;
    trilho.visivel = v;
    trilho.el.classList.toggle('visivel', v);
  }

  function lerTinta() {
    const css = getComputedStyle(raiz);
    const hex = css.getPropertyValue('--onda-cor').trim().replace('#', '');
    const v = parseInt(hex.length === 3 ? hex.replace(/./g, '$&$&') : hex, 16);
    return {
      cor: isNaN(v) ? [0.89, 0.64, 0.38] : [(v >> 16 & 255) / 255, (v >> 8 & 255) / 255, (v & 255) / 255],
      tingir: limitar(parseFloat(css.getPropertyValue('--onda-tingir')) || 0)
    };
  }

  const VERTICE = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FRAGMENTO = [
    'precision mediump float;',
    'varying vec2 v;',
    'uniform sampler2D ta,tb,tm;',
    'uniform float mist,t,mas,forca,amp;',
    'uniform vec4 rec;',
    'uniform vec2 pon,asp,tam;',
    'uniform vec3 cor;',
    'uniform float ting;',
    'float h(vec2 c){return fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);}',
    'void main(){',
    ' float mk=mas>.5?texture2D(tm,v).r:smoothstep(.0,.45,v.y);',
    ' float x=v.x*asp.x;',
    ' float d=sin(x*4.1+t*.62)*.5+sin(x*8.3-t*.95+v.y*3.)*.3+sin(x*1.7+t*.36)*.6;',
    ' vec2 q=(v-pon)*vec2(asp.x,1.);',
    ' float r=length(q);',
    ' float an=sin(r*24.-t*5.2)*exp(-r*3.6)*forca;',
    ' float dz=(d+an*2.2)*amp*mk;',
    ' vec2 uv=rec.xy+(v+vec2(dz*.22/asp.x,dz))*rec.zw;',
    ' vec3 c=mix(texture2D(ta,uv).rgb,texture2D(tb,uv).rgb,mist);',
    ' float l=dot(c,vec3(.299,.587,.114));',
    ' float sat=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));',
    ' c=mix(c,cor*l/max(dot(cor,vec3(.299,.587,.114)),.05),ting*mk*smoothstep(.02,.12,sat)*(1.-smoothstep(.72,.9,l)*(1.-smoothstep(.2,.4,sat))));',
    ' float g=smoothstep(.22,.5,l)*(1.-smoothstep(.62,.84,l));',
    ' float ci=pow(.5+.5*sin(t*2.3+h(floor(uv*tam/2.2))*6.283),3.);',
    ' float vr=exp(-pow((v.x-fract(t*.05)*1.8+.4)*3.,2.));',
    ' c+=c*g*(ci*.7+vr*.35+exp(-r*r*22.)*forca*.9)*mk;',
    ' gl_FragColor=vec4(c,1.);',
    '}'
  ].join('\n');

  const imagens = {};
  function carregarImagem(url) {
    if (!imagens[url]) {
      imagens[url] = new Promise((ok, falha) => {
        const i = new Image();
        i.onload = () => ok(i);
        i.onerror = falha;
        i.src = url;
      });
    }
    return imagens[url];
  }

  class Ondas {
    constructor(canvas, chave) {
      this.canvas = canvas;
      this.chave = chave;
      this.visivel = false;
      this.gl = null;
      this.falhou = false;
      this.pronto = false;
      this.sujo = true;
      this.fonte = '';
      this.mistura = 0;
      this.forca = 0;
      this.pon = [0.5, 0.5];
      this.rec = [0, 0, 1, 1];
      this.tam = [1, 1];
      this.amp = 0.02;
      this.asp = 4;
      this.escala = 1;
    }
    config() {
      if (modo === 'palco') return ONDAS[this.chave] || null;
      return this.chave === 'palco' ? null : ONDAS.movel;
    }
    iniciar() {
      if (this.gl || this.falhou) return !!this.gl;
      let gl = null;
      const op = { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'low-power' };
      try { gl = this.canvas.getContext('webgl', op) || this.canvas.getContext('experimental-webgl', op); } catch (e) { gl = null; }
      if (!gl) { this.falhou = true; return false; }
      const sombreador = (tipo, src) => {
        const s = gl.createShader(tipo);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
      };
      const vs = sombreador(gl.VERTEX_SHADER, VERTICE);
      const fs = sombreador(gl.FRAGMENT_SHADER, FRAGMENTO);
      if (!vs || !fs) { this.falhou = true; return false; }
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { this.falhou = true; return false; }
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      this.u = {};
      ['ta', 'tb', 'tm', 'mist', 't', 'mas', 'forca', 'amp', 'rec', 'pon', 'asp', 'tam', 'cor', 'ting'].forEach(n => { this.u[n] = gl.getUniformLocation(prog, n); });
      const tinta = lerTinta();
      gl.uniform3f(this.u.cor, tinta.cor[0], tinta.cor[1], tinta.cor[2]);
      gl.uniform1f(this.u.ting, tinta.tingir);
      gl.uniform1i(this.u.ta, 0);
      gl.uniform1i(this.u.tb, 1);
      gl.uniform1i(this.u.tm, 2);
      this.gl = gl;
      this.tex = [0, 1, 2].map(u => this.textura(u));
      this.canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.gl = null; this.falhou = true; this.canvas.classList.remove('ativa'); }, false);
      return true;
    }
    textura(unidade) {
      const gl = this.gl;
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unidade);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255]));
      return t;
    }
    enviar(unidade, fonte) {
      const gl = this.gl;
      gl.activeTexture(gl.TEXTURE0 + unidade);
      gl.bindTexture(gl.TEXTURE_2D, this.tex[unidade]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, fonte);
    }
    preparar() {
      const cfg = this.config();
      if (!cfg || !this.iniciar()) return;
      const chave = JSON.stringify(cfg);
      if (this.fonte === chave) return;
      this.fonte = chave;
      this.pronto = false;
      this.canvas.classList.remove('ativa');
      const urls = cfg.placas ? cfg.placas.map(n => PASTA + 'fundo-' + n + '.webp') : [PASTA + cfg.imagem + '.webp'];
      if (cfg.mascara) urls.push(PASTA + 'mascara-ondas-' + cfg.mascara + '.png');
      Promise.all(urls.map(carregarImagem)).then(imgs => {
        if (!this.gl || this.fonte !== chave) return;
        const recortar = img => {
          if (!cfg.placas) return img;
          const c = document.createElement('canvas');
          c.width = img.naturalWidth;
          c.height = Math.round(img.naturalHeight * (941 - cfg.y0) / 941);
          c.getContext('2d').drawImage(img, 0, img.naturalHeight - c.height, c.width, c.height, 0, 0, c.width, c.height);
          return c;
        };
        const n = cfg.placas ? cfg.placas.length : 1;
        const a = recortar(imgs[0]);
        this.enviar(0, a);
        this.enviar(1, n > 1 ? recortar(imgs[1]) : a);
        this.temMascara = !!cfg.mascara;
        if (cfg.mascara) this.enviar(2, imgs[n]);
        this.tam = [a.width, a.height];
        this.pronto = true;
        this.sujo = true;
        this.medir();
        agendar();
      }).catch(() => { this.falhou = true; });
    }
    medir() {
      const w = this.canvas.clientWidth;
      const h = this.canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, aparelhoFraco ? 1 : 1.5) * this.escala;
      const W = Math.max(1, Math.round(w * dpr));
      const H = Math.max(1, Math.round(h * dpr));
      if (this.canvas.width !== W || this.canvas.height !== H) {
        this.canvas.width = W;
        this.canvas.height = H;
      }
      const cfg = this.config();
      if (cfg && !cfg.placas) {
        const ca = w / h;
        const ta = this.tam[0] / this.tam[1];
        this.rec = ca < ta ? [(1 - ca / ta) * 0.5, 0, ca / ta, 1] : [0, 1 - ta / ca, 1, ta / ca];
        this.amp = 3.2 / h;
      } else {
        this.rec = [0, 0, 1, 1];
        this.amp = 5.5 / (941 - (cfg ? cfg.y0 : 700));
      }
      this.asp = w / h;
      this.sujo = true;
    }
    desenhar(t) {
      const gl = this.gl;
      if (!gl || !this.pronto) return;
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.uniform1f(this.u.mist, this.mistura);
      gl.uniform1f(this.u.t, t);
      gl.uniform1f(this.u.mas, this.temMascara ? 1 : 0);
      gl.uniform1f(this.u.forca, this.forca);
      gl.uniform1f(this.u.amp, this.amp);
      gl.uniform4f(this.u.rec, this.rec[0], this.rec[1], this.rec[2], this.rec[3]);
      gl.uniform2f(this.u.pon, this.pon[0], this.pon[1]);
      gl.uniform2f(this.u.asp, this.asp, 1);
      gl.uniform2f(this.u.tam, this.tam[0], this.tam[1]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!this.canvas.classList.contains('ativa')) this.canvas.classList.add('ativa');
      this.forca *= 0.955;
      this.sujo = false;
    }
    tocar(x, y, intensidade) {
      const r = this.canvas.getBoundingClientRect();
      if (!r.width || x < r.left || x > r.right || y < r.top - r.height * 0.6 || y > r.bottom) return;
      this.pon = [(x - r.left) / r.width, (y - r.top) / r.height];
      this.forca = Math.max(this.forca, intensidade);
    }
  }

  const ondas = lista('canvas[data-ondas]').map(c => new Ondas(c, c.getAttribute('data-ondas')));
  const ondasPalco = ondas.find(o => o.chave === 'palco') || { mistura: 0 };

  let pendente = false;
  let ultimo = 0;
  let media = 16;
  let lentidao = 0;
  let intervalo = aparelhoFraco ? 33 : 0;
  let ondasParadas = reduzido;

  function agendar() {
    if (pendente) return;
    pendente = true;
    requestAnimationFrame(laco);
  }

  function governar(dt) {
    media = media * 0.94 + dt * 0.06;
    if (media > 30) lentidao++;
    else if (lentidao > 0) lentidao--;
    if (lentidao < 120) return;
    lentidao = 0;
    const altas = ondas.filter(o => o.escala > 0.6);
    if (altas.length) altas.forEach(o => { o.escala = Math.max(0.6, o.escala - 0.2); o.medir(); });
    else if (intervalo < 33) intervalo = 33;
    else if (intervalo < 50) intervalo = 50;
    else ondasParadas = true;
  }

  function laco(agora) {
    pendente = false;
    if (document.hidden) return;
    const dt = ultimo ? agora - ultimo : 16;
    if (ultimo && intervalo && dt < intervalo - 3) { agendar(); return; }
    ultimo = agora;
    tempo = agora;
    if (dt < 200) governar(dt);
    const k = reduzido ? 1 : 1 - Math.exp(-Math.min(dt, 64) / 110);
    let mexendo = false;

    if (modo === 'palco') {
      const alvo = progressoPalco();
      palco.p += (alvo - palco.p) * k;
      if (Math.abs(alvo - palco.p) < 0.0004) palco.p = alvo;
      else mexendo = true;
      desenharPalco();
      const r = palco.s3 && palco.s3.getBoundingClientRect();
      const emS3 = !!r && r.top < vh * 0.5 && r.bottom > vh * 0.5;
      const noPalco = !!palco.cena && palco.cena.getBoundingClientRect().bottom > vh * 0.5;
      mostrarTrilho(noPalco || emS3);
      marcarTrilho(emS3 ? 2 : palco.p < 0.3 ? 0 : 1);
      compactarCabecalho(!noPalco || palco.p >= 0.3);
    } else {
      desenharMoveis();
      compactarCabecalho(false);
    }
    const alvoFinal = progressoFinal();
    final.e += (alvoFinal - final.e) * k;
    if (Math.abs(alvoFinal - final.e) < 0.0004) final.e = alvoFinal;
    else mexendo = true;
    desenharFinal();
    desenharRevelar();

    let vivas = false;
    ondas.forEach(o => {
      if (!o.visivel || o.falhou) return;
      if (!o.pronto) { o.preparar(); return; }
      if (ondasParadas) {
        if (o.sujo) o.desenhar(6);
        return;
      }
      o.desenhar(agora / 1000);
      vivas = true;
    });

    if (mexendo || vivas || (!reduzido && celulares().length)) agendar();
  }

  function medir() {
    vh = window.innerHeight;
    const novo = lerModo();
    if (novo !== modo) {
      modo = novo;
      limparRevelar();
      montarCelulares();
    }
    celulares().forEach(c => c.medir());
    ondas.forEach(o => { if (o.gl) { o.preparar(); o.medir(); } });
    estilos.clear();
    agendar();
  }

  function observar() {
    if (!temObservador) {
      ondas.forEach(o => { o.visivel = true; });
      lista('.secao, .cena').forEach(s => s.classList.add('carregar'));
      return;
    }
    const io = new IntersectionObserver(es => {
      es.forEach(en => {
        const o = ondas.find(x => x.canvas === en.target);
        if (!o) return;
        o.visivel = en.isIntersecting;
        if (o.visivel) { o.preparar(); o.sujo = true; }
      });
      agendar();
    }, { rootMargin: '25% 0px' });
    ondas.forEach(o => io.observe(o.canvas));

    const ioSecao = new IntersectionObserver(es => {
      es.forEach(en => {
        en.target.classList.toggle('fora', !en.isIntersecting);
        const s = revelar.find(x => x.el === en.target);
        if (s) s.visivel = en.isIntersecting;
      });
      agendar();
    }, { rootMargin: '40px 0px' });
    lista('.secao, .cena').forEach(s => ioSecao.observe(s));

    const ioCarga = new IntersectionObserver(es => {
      es.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add('carregar');
        ioCarga.unobserve(en.target);
      });
    }, { rootMargin: '120% 0px' });
    lista('.secao, .cena').forEach(s => ioCarga.observe(s));
  }

  function prepararInteracao() {
    const tocar = (x, y, f) => {
      if (ondasParadas) return;
      ondas.forEach(o => { if (o.visivel && o.pronto) o.tocar(x, y, f); });
      agendar();
    };
    window.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') tocar(e.clientX, e.clientY, 1); }, { passive: true });
    window.addEventListener('pointerdown', e => tocar(e.clientX, e.clientY, 1.4), { passive: true });
    window.addEventListener('scroll', agendar, { passive: true });

    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href').slice(1);
      if (!id) return;
      let destino = null;
      if (modo === 'palco' && palco.cena && (id === 'inicio' || id === 'desmontagem')) {
        const topo = palco.cena.getBoundingClientRect().top + window.pageYOffset;
        destino = id === 'inicio' ? topo : topo + (palco.cena.offsetHeight - vh) * 0.52;
      } else {
        const alvo = document.getElementById(id);
        if (alvo) destino = alvo.getBoundingClientRect().top + window.pageYOffset;
      }
      if (destino === null) return;
      e.preventDefault();
      try { window.scrollTo({ top: destino, behavior: reduzido ? 'auto' : 'smooth' }); } catch (erro) { window.scrollTo(0, destino); }
    });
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
    const inicio = x => { x0 = x; };
    const fim = x => {
      if (x0 === null) return;
      const d = x - x0;
      x0 = null;
      if (Math.abs(d) > 40) { mostrar(atual + (d < 0 ? 1 : -1)); reiniciar(); }
    };
    pista.addEventListener('touchstart', e => inicio(e.touches[0].clientX), { passive: true });
    pista.addEventListener('touchend', e => fim(e.changedTouches[0].clientX), { passive: true });
    pista.addEventListener('mousedown', e => inicio(e.clientX));
    pista.addEventListener('mouseup', e => fim(e.clientX));
    raizC.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { mostrar(atual - 1); reiniciar(); }
      if (e.key === 'ArrowRight') { mostrar(atual + 1); reiniciar(); }
    });
    raizC.addEventListener('mouseenter', () => clearInterval(timer));
    raizC.addEventListener('mouseleave', reiniciar);
    mostrar(atual);
    reiniciar();
  }

  const linkWhatsapp = texto => 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(texto);

  function prepararFormulario() {
    lista('[data-whatsapp]').forEach(a => { a.href = linkWhatsapp(CONFIG.saudacao); });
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
      const linhas = [CONFIG.saudacao, '', 'Nome: ' + d.nome.value.trim(), 'WhatsApp: ' + d.whatsapp.value.trim()];
      if (d.email.value.trim()) linhas.push('E-mail: ' + d.email.value.trim());
      linhas.push('Aparelho: ' + d.modelo.value, 'Problema: ' + d.problema.value.trim());
      aviso.textContent = 'Abrindo o WhatsApp…';
      window.open(linkWhatsapp(linhas.join('\n')), '_blank', 'noopener');
    });
  }

  function iniciar() {
    const ano = document.querySelector('[data-ano]');
    if (ano) ano.textContent = new Date().getFullYear();
    prepararRevelar();
    montarCelulares();
    prepararMenu();
    prepararCarrossel();
    prepararFormulario();
    prepararInteracao();
    observar();
    requestAnimationFrame(() => { raiz.classList.add('pronto'); medir(); });
    let espera = 0;
    window.addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(medir, 140); }, { passive: true });
    window.addEventListener('load', medir);
    document.addEventListener('visibilitychange', () => { ultimo = 0; agendar(); });
  }

  iniciar();
})();
/*! RNCWEB · motor visual e interações */

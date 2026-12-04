(() => {
  'use strict';

  const CONFIG = {
    whatsapp: '5500000000000',
    saudacao: 'Olá, RNCWEB! Gostaria de solicitar um orçamento.',
    autoplayAvaliacoes: 6500
  };

  const R = window.RNCWEB || {};
  const motor = R.motor, ondas = R.ondas, iphone = R.iphone;
  const raiz = document.documentElement;
  const corpo = document.body;
  const reduzido = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const aparelhoFraco = (navigator.deviceMemory || 4) <= 3 || (navigator.hardwareConcurrency || 4) <= 4;
  const temObservador = 'IntersectionObserver' in window;

  const limitar = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const faixa = (v, a, b) => limitar((v - a) / (b - a));
  const saida = t => 1 - Math.pow(1 - t, 3);
  const lerModo = () => (getComputedStyle(raiz).getPropertyValue('--modo').trim() || 'movel');
  const lista = sel => Array.prototype.slice.call(document.querySelectorAll(sel));
  const um = sel => document.querySelector(sel);

  raiz.classList.add('js');
  if (aparelhoFraco) raiz.classList.add('leve');
  if (!reduzido) raiz.classList.add('movimento');

  let modo = lerModo();
  let vh = window.innerHeight;
  let tempo = 0;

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
    quadro: um('.cena-quadro'),
    p: 0,
    s1: lista('.s1 .painel, .s1 .chamadas, .s1 .explore'),
    s2: lista('.s2 .painel'),
    s2chamadas: lista('.s2 .chamadas'),
    icones: [lista('.s1 .chamada-icone'), lista('.s2 .chamada-icone')],
    svg: um('.ligacoes'),
    vis: 0
  };
  palco.linhas = palco.svg ? lista('.ligacoes path') : [];
  palco.pontos = palco.svg ? lista('.ligacoes circle') : [];
  const final = { el: um('[data-celular="final"]'), e: 0 };
  const nucleo = { el: um('[data-nucleo]'), e: 0 };

  function progressoPalco() {
    if (!palco.cena) return 0;
    const r = palco.cena.getBoundingClientRect();
    return limitar(-r.top / Math.max(1, r.height - vh));
  }

  function desenharTextosPalco() {
    const p = palco.p;
    const sai1 = faixa(p, 0.06, 0.2);
    palco.s1.forEach((el, i) => estilo(el, 1 - faixa(p, 0.06 + i * 0.02, 0.18 + i * 0.02), -sai1 * 40));
    const entra2 = saida(faixa(p, 0.28, 0.44));
    palco.s2.forEach(el => estilo(el, entra2, (1 - entra2) * 46));
    const ch = saida(faixa(p, 0.3, 0.46)) * (1 - faixa(p, 0.62, 0.74));
    palco.s2chamadas.forEach(el => estilo(el, ch, (1 - ch) * 18));
    palco.vis = Math.max(1 - faixa(p, 0.06, 0.16), ch);
    palco.grupo = p < 0.24 ? 0 : 1;
  }

  function desenharLigacoes() {
    const svg = palco.svg, A = iphone && iphone.ancoras;
    if (!svg || !A || !A.tela || modo !== 'palco') return;
    const op = palco.vis;
    svg.style.opacity = op.toFixed(3);
    if (op < 0.01) return;
    const base = palco.quadro.getBoundingClientRect();
    const icones = palco.icones[palco.grupo];
    ['tela', 'cameras', 'bateria', 'placa'].forEach((n, i) => {
      const a = A[n], ic = icones[i];
      if (!a || !ic) return;
      const r = ic.getBoundingClientRect();
      const ax = a[0] - base.left, ay = a[1] - base.top, ix = r.left - base.left - 10, iy = r.top + r.height / 2 - base.top;
      palco.linhas[i].setAttribute('d', 'M' + ax.toFixed(1) + ' ' + ay.toFixed(1) + 'L' + (ix - 34).toFixed(1) + ' ' + iy.toFixed(1) + 'L' + ix.toFixed(1) + ' ' + iy.toFixed(1));
      palco.pontos[i].setAttribute('cx', ix.toFixed(1)); palco.pontos[i].setAttribute('cy', iy.toFixed(1));
    });
  }

  const revelar = [];
  function prepararRevelar() {
    const seletor = '.painel>*, .servicos .sobretitulo, .servicos-titulo, .cartoes>li, .numeros>li, .como-cabeca, .como-passos>li, .etapa, .hexagonos>li, .carrossel, .numeros-painel>li, .vantagens>li, .formulario, .infos>li, .encerramento>*, .rodape, .nucleo-rotulos';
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

  const trilho = { el: um('.trilho'), fases: lista('.trilho-fase'), atual: -1, visivel: null };
  const cabecalho = { el: um('.cabecalho'), compacto: null };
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

  const cenas = [];
  function registrar(el, tipo, extra) { if (el) cenas.push(Object.assign({ el, tipo, visivel: !temObservador, foco: 0 }, extra)); }
  function montarCenas() {
    cenas.length = 0;
    lista('[data-ondas]').forEach(el => registrar(el, 'ondas', { cfg: el.getAttribute('data-ondas') }));
    lista('[data-celular]').forEach(el => registrar(el, el.getAttribute('data-celular')));
    registrar(nucleo.el, 'nucleo');
    lista('[data-cartao]').forEach(el => registrar(el, 'cartao', { i: +el.getAttribute('data-cartao'), alvo: el.closest('.cartao') }));
    lista('[data-pedestal]').forEach(el => registrar(el, 'pedestal', { i: +el.getAttribute('data-pedestal'), alvo: el.closest('.etapa') }));
    cenas.forEach(c => { if (c.alvo) { c.alvo.addEventListener('pointerenter', () => { c.mira = 1; agendar(); }); c.alvo.addEventListener('pointerleave', () => { c.mira = 0; agendar(); }); } });
  }

  const gov = { media: 16, cont: 0, escala: aparelhoFraco ? 0.8 : 1, intervalo: aparelhoFraco ? 33 : 0, densidade: aparelhoFraco ? 0.55 : 1 };
  function governar(dt) {
    gov.media += (dt - gov.media) * 0.06;
    if (++gov.cont < 90) return;
    gov.cont = 0;
    const alvo = gov.intervalo || 16.7;
    if (gov.media < alvo * 1.4) return;
    if (gov.escala > 0.62) gov.escala = Math.max(0.6, gov.escala - 0.14);
    else if (gov.densidade > 0.42) gov.densidade -= 0.18;
    else if (!gov.intervalo) gov.intervalo = 33;
  }

  const ponteiro = { x: -1e4, y: -1e4, forca: 0, fase: 0, nx: 0, ny: 0, ax: 0, ay: 0 };
  let tres = false, papel = null, papelQuadro = 0;

  function iniciar3d() {
    const canvas = um('.tela-3d');
    if (!canvas || !motor || !ondas || !iphone) return;
    motor.dprMax = aparelhoFraco ? 1 : 1.5;
    if (!motor.iniciar(canvas, aparelhoFraco) || !ondas.iniciar() || !iphone.iniciar(aparelhoFraco)) {
      raiz.classList.add('sem-3d');
      return;
    }
    papel = motor.fbo(aparelhoFraco ? 256 : 512, aparelhoFraco ? 512 : 1024);
    tres = true;
  }

  const ret = r => ({ x: r.left, y: r.top, w: r.width, h: r.height });
  const naTela = r => r.width > 2 && r.height > 2 && r.bottom > -40 && r.top < vh + 40 && r.right > 0 && r.left < window.innerWidth;

  function renderizar(t, dt) {
    if (!tres || motor.falhou) return false;
    const gl = motor.gl;
    motor.medir(gov.escala);
    gl.viewport(0, 0, motor.canvas.width, motor.canvas.height);
    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const visiveis = [];
    cenas.forEach(c => {
      if (!c.visivel) return;
      const r = c.el.getBoundingClientRect();
      if (naTela(r)) visiveis.push([c, r]);
    });
    if (!visiveis.length) return false;
    const precisaPapel = visiveis.some(v => v[0].tipo !== 'ondas' && v[0].tipo !== 'cartao' && v[0].tipo !== 'pedestal');
    if (precisaPapel && papel && (reduzido ? !papelQuadro : ++papelQuadro % 2 === 1)) {
      ondas.papel(papel, ondas.CONFIG.papel, t);
      if (reduzido) papelQuadro = 1;
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    ponteiro.forca *= Math.pow(0.95, dt / 16);
    ponteiro.fase += dt * 0.007;
    const w = window.innerWidth;
    visiveis.forEach(([c, r]) => {
      if (c.tipo !== 'ondas') return;
      const caixa = { x: 0, y: r.top, w, h: r.height };
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.SCISSOR_TEST);
      if (!motor.recortar(caixa, 0)) return;
      const cfg = ondas.CONFIG[modo === 'palco' ? c.cfg : 'movel'] || ondas.CONFIG.movel;
      ondas.faixa(cfg, caixa, t, ponteiro, gov.densidade);
    });
    const estado = { t, papel: papel && papel.t, ponteiro: [ponteiro.ax, ponteiro.ay] };
    visiveis.forEach(([c, r]) => {
      if (c.tipo === 'ondas') return;
      const caixa = ret(r);
      caixa.folga = c.tipo === 'palco' || c.tipo === 'final' ? 420 : c.tipo === 'nucleo' ? 160 : 0;
      if (c.tipo === 'abertura' || c.tipo === 'desmontagem') {
        caixa.x += caixa.w * 0.14; caixa.y += caixa.h * 0.08; caixa.w *= 0.8; caixa.h *= 0.8; caixa.folga = 120;
      }
      c.foco += ((c.mira || 0) - c.foco) * Math.min(1, dt / 160);
      estado.foco = c.foco;
      if (c.tipo === 'palco') { estado.p = palco.p; iphone.palco(caixa, estado); }
      else if (c.tipo === 'abertura') { estado.p = 0; iphone.palco(caixa, estado); }
      else if (c.tipo === 'desmontagem') { estado.p = 0.12 + 0.3 * saida(faixa((vh - r.top) / (vh * 0.9), 0.1, 1)); iphone.palco(caixa, estado); }
      else if (c.tipo === 'final') { estado.e = final.e; iphone.final(caixa, estado); }
      else if (c.tipo === 'nucleo') { estado.e = nucleo.e; iphone.nucleo(caixa, estado); }
      else if (c.tipo === 'cartao') iphone.cartao(c.i, caixa, estado);
      else if (c.tipo === 'pedestal') iphone.pedestal(c.i, caixa, estado);
    });
    gl.disable(gl.SCISSOR_TEST);
    return true;
  }

  function progressoFinal() {
    if (!final.el) return 0;
    if (modo === 'palco') return limitar(1 - final.el.closest('.secao').getBoundingClientRect().top / vh);
    return faixa((vh - final.el.getBoundingClientRect().top) / (vh * 0.85), 0.05, 1);
  }

  let pendente = false, ultimo = 0;
  function agendar() {
    if (pendente) return;
    pendente = true;
    requestAnimationFrame(laco);
  }

  function laco(agora) {
    pendente = false;
    if (document.hidden) return;
    const dt = ultimo ? Math.min(agora - ultimo, 100) : 16;
    if (ultimo && gov.intervalo && dt < gov.intervalo - 3) { agendar(); return; }
    ultimo = agora;
    if (!reduzido) tempo += dt / 1000;
    if (dt < 90) governar(dt);
    const k = reduzido ? 1 : 1 - Math.exp(-dt / 110);
    let mexendo = false;
    const aproximar = (o, alvo) => { o += (alvo - o) * k; if (Math.abs(alvo - o) < 0.0004) return alvo; mexendo = true; return o; };

    ponteiro.ax += (ponteiro.nx - ponteiro.ax) * Math.min(1, dt / 220);
    ponteiro.ay += (ponteiro.ny - ponteiro.ay) * Math.min(1, dt / 220);

    if (modo === 'palco') {
      palco.p = aproximar(palco.p, progressoPalco());
      desenharTextosPalco();
      const r = palco.s3 && palco.s3.getBoundingClientRect();
      const emS3 = !!r && r.top < vh * 0.5 && r.bottom > vh * 0.5;
      const noPalco = !!palco.cena && palco.cena.getBoundingClientRect().bottom > vh * 0.5;
      mostrarTrilho(noPalco || emS3);
      marcarTrilho(emS3 ? 2 : palco.p < 0.3 ? 0 : 1);
      compactarCabecalho(!noPalco || palco.p >= 0.3);
    } else compactarCabecalho(false);
    final.e = aproximar(final.e, progressoFinal());
    if (nucleo.el) nucleo.e = aproximar(nucleo.e, faixa((vh - nucleo.el.getBoundingClientRect().top) / vh, 0, 0.8));
    desenharRevelar();
    const vivo = renderizar(tempo, dt);
    desenharLigacoes();
    if (mexendo || (vivo && !reduzido)) agendar();
  }

  function medir() {
    vh = window.innerHeight;
    const novo = lerModo();
    if (novo !== modo) { modo = novo; limparRevelar(); }
    estilos.clear();
    agendar();
  }

  function ondaCartao() {
    const css = getComputedStyle(raiz);
    const cor = css.getPropertyValue('--onda-ouro').trim() || '#e2a462';
    const brilho = css.getPropertyValue('--onda-brilho').trim() || '#ffd9a0';
    const linhas = 16, pontos = 84;
    let corpo = '';
    for (let j = 0; j < linhas; j++) {
      const k = j / (linhas - 1), y0 = 34 + 118 * Math.pow(k, 1.45), amp = 9 + 20 * k;
      let d = '';
      for (let i = 0; i <= pontos; i++) {
        const u = i / pontos;
        const y = y0 - amp * Math.sin(u * 5.2 + 0.9 + k * 1.3) * Math.sin(u * 3.1415) - 5 * Math.sin(u * 13 + j * 0.45) * k;
        d += 'M' + (u * 400).toFixed(1) + ' ' + y.toFixed(1) + 'h0';
      }
      const crista = j === 2 || j === 3;
      corpo += '<path d="' + d + '" stroke="' + (crista ? brilho : cor) + '" stroke-width="' + (0.9 + 1.7 * k).toFixed(2) + '" opacity="' + (crista ? 0.95 : 0.22 + 0.6 * k).toFixed(2) + '"/>';
    }
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 170" preserveAspectRatio="xMidYMax slice"><g fill="none" stroke-linecap="round">' + corpo + '</g></svg>';
    raiz.style.setProperty('--onda-cartao', 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")');
  }

  function observar() {
    if (!temObservador) {
      lista('.secao').forEach(s => { const r = revelar.find(x => x.el === s); if (r) r.visivel = true; });
      return;
    }
    const io = new IntersectionObserver(es => {
      es.forEach(en => cenas.forEach(c => { if (c.el === en.target) c.visivel = en.isIntersecting; }));
      agendar();
    }, { rootMargin: '30% 0px' });
    cenas.forEach(c => io.observe(c.el));
    const ioSecao = new IntersectionObserver(es => {
      es.forEach(en => {
        en.target.classList.toggle('fora', !en.isIntersecting);
        const s = revelar.find(x => x.el === en.target);
        if (s) s.visivel = en.isIntersecting;
      });
      agendar();
    }, { rootMargin: '40px 0px' });
    lista('.secao, .cena').forEach(s => ioSecao.observe(s));
  }

  function prepararInteracao() {
    const tocar = (x, y, f) => {
      ponteiro.x = x; ponteiro.y = y; ponteiro.forca = Math.max(ponteiro.forca, f);
      ponteiro.nx = limitar(x / window.innerWidth * 2 - 1, -1, 1);
      ponteiro.ny = limitar(y / vh * 2 - 1, -1, 1);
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
    const ano = um('[data-ano]');
    if (ano) ano.textContent = new Date().getFullYear();
    ondaCartao();
    iniciar3d();
    prepararRevelar();
    montarCenas();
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
/*! RNCWEB · orquestra rolagem, 3D e interações */

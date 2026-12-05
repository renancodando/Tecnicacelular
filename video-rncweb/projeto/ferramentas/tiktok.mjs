// série TikTok: papel, tinta e laranja, nada a ver com o dourado dos Reels
import { W, H, cena, r2 } from './base.mjs';

export const TK = { papel: '#f3efe6', tinta: '#141414', laranja: '#ff5a1f', suave: '#6b665e', branco: '#ffffff', verde: '#1f9d55' };
const MONO = "ui-monospace, 'DejaVu Sans Mono', monospace";

const cssTK = `
#root { background: ${TK.papel}; color: ${TK.tinta}; }
#root .tk-fundo { position: absolute; inset: 0; background-color: ${TK.papel}; background-image: radial-gradient(rgba(20,20,20,.14) 2px, rgba(20,20,20,0) 2.6px); background-size: 40px 40px; }
#root .tk-h { font-family: "Sans"; font-weight: 900; letter-spacing: -.025em; line-height: .94; }
#root .tk-tag { font: 600 26px ${MONO}; letter-spacing: .06em; text-transform: uppercase; }
#root .tk-ades { position: absolute; display: inline-block; padding: 14px 28px; border: 4px solid ${TK.tinta}; border-radius: 16px; background: ${TK.laranja}; color: ${TK.tinta}; box-shadow: 7px 7px 0 ${TK.tinta}; font: 800 38px "Sans"; white-space: nowrap; }
#root .tk-ades.claro { background: ${TK.branco}; }
#root .tk-quadro { position: absolute; border: 5px solid ${TK.tinta}; border-radius: 26px; box-shadow: 14px 14px 0 ${TK.tinta}; background: ${TK.branco}; overflow: hidden; }
#root .tk-barra { position: absolute; left: 0; top: 0; right: 0; height: 56px; border-bottom: 5px solid ${TK.tinta}; background: ${TK.branco}; display: flex; align-items: center; gap: 10px; padding: 0 20px; z-index: 2; }
#root .tk-barra i { width: 16px; height: 16px; border: 3px solid ${TK.tinta}; border-radius: 4px; display: block; }
#root .tk-barra b { margin-left: 12px; flex: 1; height: 32px; border: 3px solid ${TK.tinta}; border-radius: 16px; font: 500 17px ${MONO}; display: flex; align-items: center; padding-left: 16px; color: ${TK.tinta}; }
#root .tk-conteudo { position: absolute; left: 0; right: 0; top: 56px; bottom: 0; overflow: hidden; }
#root .tk-cel { position: absolute; width: 380px; height: 780px; border: 6px solid ${TK.tinta}; border-radius: 58px; background: ${TK.tinta}; box-shadow: 14px 14px 0 ${TK.tinta}; padding: 9px; }
#root .tk-cel .tela { position: relative; width: 100%; height: 100%; border-radius: 46px; overflow: hidden; background: ${TK.branco}; }
#root .tk-cel .ilha { position: absolute; left: 50%; top: 14px; width: 100px; height: 28px; margin-left: -50px; border-radius: 14px; background: ${TK.tinta}; z-index: 5; }
#root .tk-mk { position: relative; display: inline-block; padding: 0 .1em; }
#root .tk-mk > i { position: absolute; left: 0; right: 0; top: .08em; bottom: .02em; background: ${TK.laranja}; transform-origin: 0 50%; z-index: 0; display: block; }
#root .tk-mk > span { position: relative; z-index: 1; }
#root .tk-faixa { position: absolute; left: -60px; width: 1200px; height: 84px; background: ${TK.laranja}; border-top: 5px solid ${TK.tinta}; border-bottom: 5px solid ${TK.tinta}; overflow: hidden; }
#root .tk-faixa div { position: absolute; left: 0; top: 14px; white-space: nowrap; font: 900 44px "Sans"; letter-spacing: .02em; }
#root .tk-cortina { position: absolute; inset: 0; background: ${TK.laranja}; transform-origin: 0 50%; transform: scaleX(0); z-index: 50; }
#root .tk-cortina.preta { background: ${TK.tinta}; }
#root .tk-ficticio { position: absolute; left: 70px; top: 1250px; font: 600 20px ${MONO}; letter-spacing: .08em; text-transform: uppercase; color: ${TK.suave}; }
#root .lt { opacity: 0; }`;

// ---------- utilidades de animação ----------
const pop = (sel, t, o = {}) => `tl.fromTo("${sel}",{scale:${o.de ?? 0.3},opacity:0,rotation:${o.rot0 ?? -10}},{scale:1,opacity:1,rotation:${o.rot ?? 0},duration:${o.d ?? 0.45},ease:"back.out(2.2)",stagger:${o.s ?? 0}},${r2(t)});\n`;
const subir = (sel, t, o = {}) => `tl.fromTo("${sel}",{yPercent:${o.y ?? 110},opacity:0},{yPercent:0,opacity:1,duration:${o.d ?? 0.4},stagger:${o.s ?? 0.05},ease:"expo.out"},${r2(t)});\n`;
const marcar = (sel, t) => `tl.fromTo("${sel} > i",{scaleX:0},{scaleX:1,duration:.32,ease:"expo.out"},${r2(t)});\n`;
const cortina = (id, t, preta = false) => `tl.fromTo("#${id}-cort${preta ? 'p' : ''}",{scaleX:0,transformOrigin:"0% 50%"},{scaleX:1,duration:.22,ease:"power3.in",immediateRender:false},${r2(t)});
tl.to("#${id}-cort${preta ? 'p' : ''}",{scaleX:0,transformOrigin:"100% 50%",duration:.26,ease:"power3.out"},${r2(t + 0.22)});\n`;
const letras = (texto, cls = 'lt') => [...texto].map(c => `<span class="${cls}">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
const digitar = (sel, n, t0, passo) => Array.from({ length: n }, (_, i) => `tl.set("${sel} .lt:nth-child(${i + 1})",{opacity:1},${r2(t0 + i * passo)});`).join('\n') + '\n';
const pals = t => t.split(' ').map(p => `<span class="pp" style="display:inline-block">${p}</span>`).join(' ');
const mk = t => `<span class="tk-mk"><i></i><span>${t}</span></span>`;

function faixa(id, texto, top, rot, dur, dir = 1) {
  const rep = Array(8).fill(texto).join('  ✦  ');
  return {
    html: `<div class="tk-faixa" id="${id}" style="top:${top}px;transform:rotate(${rot}deg)"><div id="${id}-t">${rep}</div></div>`,
    js: `tl.fromTo("#${id}-t",{x:${dir > 0 ? -400 : -1400}},{x:${dir > 0 ? -1400 : -400},duration:${r2(dur)},ease:"none"},0);\n`,
  };
}

function navegador(id, url, conteudo, w = 880, h = 600) {
  return `<div class="tk-quadro" id="${id}" style="width:${w}px;height:${h}px"><div class="tk-barra"><i></i><i></i><i></i><b>${url}</b></div><div class="tk-conteudo">${conteudo}</div></div>`;
}
const celular = (id, conteudo) => `<div class="tk-cel" id="${id}"><div class="tela">${conteudo}<div class="ilha"></div></div></div>`;

// ---------- sites fictícios ----------
export const NICHOS = {
  barbearia: { nome: 'Navalha Norte', url: 'navalhanorte.com.br', fundo: '#15261f', texto: '#efe6d2', acento: '#c8553d', fonte: 'Serifa', kicker: 'Barbearia desde 2012', titulo: ['Corte clássico,', 'atitude moderna.'], botao: 'Agendar horário', cards: ['Corte', 'Barba', 'Combo'], rotulo: 'Barbearia' },
  confeitaria: { nome: 'Ateliê Açúcar', url: 'ateliacucar.com.br', fundo: '#fbe3e8', texto: '#4a2c2a', acento: '#e0457b', fonte: 'Serifa', italico: true, kicker: 'Confeitaria artesanal', titulo: ['Bolos que viram', 'lembrança.'], botao: 'Encomendar', cards: ['Bolos', 'Doces finos', 'Festas'], rotulo: 'Confeitaria' },
  clinica: { nome: 'Lume Estética', url: 'lumeestetica.com.br', fundo: '#e9eee6', texto: '#22302a', acento: '#5f8a6a', fonte: 'Sans', leve: true, kicker: 'Clínica de estética', titulo: ['Sua pele no', 'seu melhor tempo.'], botao: 'Agendar avaliação', cards: ['Facial', 'Corporal', 'Laser'], rotulo: 'Clínica de estética' },
  pet: { nome: 'Patas & Cia', url: 'patasecia.com.br', fundo: '#ffd23f', texto: '#121212', acento: '#1d3ec2', fonte: 'Sans', kicker: 'Pet shop · banho e tosa', titulo: ['Banho, tosa', 'e muito carinho.'], botao: 'Agendar banho', cards: ['Banho', 'Tosa', 'Rações'], rotulo: 'Pet shop' },
  academia: { nome: 'Ferro 24', url: 'ferro24.com.br', fundo: '#111111', texto: '#ffffff', acento: '#e63b2e', fonte: 'Sans', caixa: true, kicker: 'Academia 24 horas', titulo: ['TREINE', 'SEM DESCULPA.'], botao: 'Aula experimental', cards: ['Musculação', 'Funcional', 'Lutas'], rotulo: 'Academia' },
};

function arte(n, c, esc = 1) {
  const s = v => r2(v * esc);
  if (n === 'barbearia') return `<div style="position:absolute;left:${s(40)}px;top:${s(10)}px;width:${s(220)}px;height:${s(220)}px;border-radius:50%;border:${s(8)}px solid ${c.texto};background:repeating-linear-gradient(135deg,${c.acento} 0 ${s(22)}px,${c.texto} ${s(22)}px ${s(44)}px)"></div><div style="position:absolute;left:${s(115)}px;top:${s(240)}px;width:${s(70)}px;height:${s(26)}px;border-radius:${s(6)}px;background:${c.texto}"></div>`;
  if (n === 'confeitaria') return [[20, 170, 260, 80], [50, 100, 200, 74], [85, 40, 130, 64]].map(([x, y, w, h], i) => `<div style="position:absolute;left:${s(x)}px;top:${s(y)}px;width:${s(w)}px;height:${s(h)}px;border-radius:${s(18)}px ${s(18)}px ${s(10)}px ${s(10)}px;background:${i === 1 ? c.acento : '#fff'};border:${s(5)}px solid ${c.texto}"></div>`).join('') + `<div style="position:absolute;left:${s(138)}px;top:${s(6)}px;width:${s(24)}px;height:${s(36)}px;border-radius:50% 50% 40% 40%;background:${c.acento};border:${s(4)}px solid ${c.texto}"></div>`;
  if (n === 'clinica') return [0, 1, 2].map(i => `<div style="position:absolute;left:${s(30 + i * 30)}px;top:${s(10 + i * 30)}px;width:${s(240 - i * 60)}px;height:${s(240 - i * 60)}px;border-radius:50%;border:${s(3)}px solid ${c.acento};opacity:${1 - i * 0.2}"></div>`).join('') + `<div style="position:absolute;left:${s(118)}px;top:${s(92)}px;width:${s(64)}px;height:${s(80)}px;border-radius:0 70% 0 70%;background:${c.acento}"></div>`;
  if (n === 'pet') return `<div style="position:absolute;left:${s(80)}px;top:${s(110)}px;width:${s(140)}px;height:${s(120)}px;border-radius:50%;background:${c.acento}"></div>` + [[40, 50], [95, 10], [165, 10], [220, 50]].map(([x, y]) => `<div style="position:absolute;left:${s(x)}px;top:${s(y)}px;width:${s(50)}px;height:${s(62)}px;border-radius:50%;background:${c.acento}"></div>`).join('');
  if (n === 'academia') return `<div style="position:absolute;left:${s(30)}px;top:${s(118)}px;width:${s(240)}px;height:${s(24)}px;background:${c.texto}"></div>` + [[20, 70], [56, 50], [210, 50], [246, 70]].map(([x, y]) => `<div style="position:absolute;left:${s(x - 10)}px;top:${s(y)}px;width:${s(34)}px;height:${s(260 - y * 2)}px;border-radius:${s(6)}px;background:${c.acento};border:${s(4)}px solid ${c.texto}"></div>`).join('');
  return '';
}

function tituloSite(c, tam) {
  const f = c.fonte === 'Serifa' ? `'Serifa', serif` : `'Sans', sans-serif`;
  const peso = c.leve ? 300 : c.fonte === 'Serifa' ? 400 : 900;
  return `<div style="font:${c.italico ? 'italic ' : ''}${peso} ${tam}px/1.02 ${f};color:${c.texto};letter-spacing:${c.fonte === 'Serifa' ? '-.01em' : '-.03em'}">${c.titulo.join('<br>')}</div>`;
}

export function siteDesk(n, idp) {
  const c = NICHOS[n];
  const cards = c.cards.map(t => `<div style="flex:1;height:170px;border-radius:18px;background:${c.texto};opacity:.08"></div>`).join('');
  return `<div id="${idp}" data-layout-allow-overlap style="position:absolute;left:0;top:0;width:100%;height:1100px;background:${c.fundo};font-family:'Sans'">
<div style="display:flex;align-items:center;gap:26px;padding:22px 40px;font:500 17px 'Sans';color:${c.texto}"><b style="font:800 24px ${c.fonte === 'Serifa' ? "'Serifa'" : "'Sans'"};margin-right:auto">${c.nome}</b>${c.cards.map(t => `<span style="opacity:.75">${t}</span>`).join('')}<span style="padding:10px 20px;border-radius:30px;background:${c.acento};color:#fff;font-weight:700">${c.botao}</span></div>
<div style="position:absolute;left:40px;top:120px;width:470px"><div style="font:600 15px ${MONO};letter-spacing:.1em;text-transform:uppercase;color:${c.acento};margin-bottom:18px">${c.kicker}</div>${tituloSite(c, 54)}
<div style="margin-top:20px;font:400 18px/1.45 'Sans';color:${c.texto};opacity:.75">Atendimento rápido, agenda online e pedido direto no WhatsApp.</div>
<div style="display:flex;gap:14px;margin-top:26px"><span class="${idp}-bt" style="display:inline-block;padding:16px 28px;border-radius:40px;background:${c.acento};color:#fff;font:700 19px 'Sans'">${c.botao}</span><span style="display:inline-block;padding:16px 24px;border-radius:40px;border:2px solid ${c.texto};color:${c.texto};font:600 19px 'Sans'">WhatsApp</span></div></div>
<div class="${idp}-arte" style="position:absolute;left:540px;top:110px;width:300px;height:300px">${arte(n, c)}</div>
<div style="position:absolute;left:40px;right:40px;top:560px;display:flex;gap:20px">${cards}</div>
<div style="position:absolute;left:40px;right:40px;top:760px;display:flex;gap:20px">${cards}</div></div>`;
}

export function siteMovel(n, idp) {
  const c = NICHOS[n];
  return `<div id="${idp}" data-layout-allow-overlap style="position:absolute;left:0;top:0;width:100%;height:1300px;background:${c.fundo};font-family:'Sans'">
<div style="display:flex;align-items:center;padding:54px 24px 14px;color:${c.texto}"><b style="font:800 21px ${c.fonte === 'Serifa' ? "'Serifa'" : "'Sans'"};margin-right:auto">${c.nome}</b><span style="width:26px;height:3px;background:${c.texto};box-shadow:0 8px 0 ${c.texto},0 -8px 0 ${c.texto}"></span></div>
<div class="${idp}-arte" style="position:relative;margin:16px auto 0;width:210px;height:210px">${arte(n, c, 0.7)}</div>
<div style="padding:18px 24px 0"><div style="font:600 12px ${MONO};letter-spacing:.1em;text-transform:uppercase;color:${c.acento};margin-bottom:12px">${c.kicker}</div>${tituloSite(c, 38)}
<div style="margin-top:14px;font:400 15px/1.45 'Sans';color:${c.texto};opacity:.75">Agenda online e pedido direto no WhatsApp.</div>
<div class="${idp}-bt" style="margin-top:20px;padding:16px;border-radius:40px;background:${c.acento};color:#fff;font:700 17px 'Sans';text-align:center">${c.botao}</div>
<div style="margin-top:12px;padding:14px;border-radius:40px;border:2px solid ${c.texto};color:${c.texto};font:600 16px 'Sans';text-align:center">Falar no WhatsApp</div></div>
${c.cards.map(t => `<div style="margin:16px 24px 0;height:120px;border-radius:18px;background:${c.texto};opacity:.08"></div>`).join('')}</div>`;
}

// site ruim, cara de 2009, pra contrastar
function siteVelho(idp) {
  return `<div id="${idp}" data-layout-allow-overlap style="position:absolute;left:0;top:0;width:100%;height:900px;background:#fff;font-family:'DejaVu Serif',serif;color:#222">
<div style="background:#3355aa;color:#ff0;font:700 30px 'DejaVu Serif',serif;padding:14px 20px">BEM-VINDO AO NOSSO SITE!!!</div>
<div style="padding:16px 20px;font-size:17px"><u style="color:#00e">Home</u> | <u style="color:#00e">Empresa</u> | <u style="color:#00e">Produtos</u> | <u style="color:#00e">Fale Conosco</u></div>
<div style="margin:0 20px;height:220px;background:#c9c9c9;display:flex;align-items:center;justify-content:center;font-size:18px;color:#777">[imagem]</div>
<div style="padding:18px 20px;font-size:16px;line-height:1.4">Somos uma empresa séria e comprometida com a qualidade, atuando no mercado com excelência e tradição desde muitos anos atrás.</div></div>`;
}

const ficticio = (id, texto = 'Exemplo ilustrativo · site fictício') => `<div class="tk-ficticio" id="${id}-fic">${texto}</div>`;

// ---------- V1 · gancho: 3 sinais ----------
export function tkSinaisGancho({ id, dur, espanta }) {
  const f1 = faixa(`${id}-fx1`, 'SITE LENTO  ✦  SITE QUEBRADO  ✦  SEM WHATSAPP', 1370, -4, dur);
  const css = `${cssTK}
#${id}-num { position: absolute; left: 70px; top: 250px; font: 900 600px/0.8 "Sans"; color: ${TK.laranja}; -webkit-text-stroke: 16px ${TK.tinta}; paint-order: stroke fill; letter-spacing: -.05em; }
#${id}-t1 { position: absolute; left: 70px; top: 790px; width: 940px; font-size: 84px; }
#${id}-t2 { position: absolute; left: 70px; top: 885px; width: 980px; font-size: 96px; }
#${id}-sel { left: 610px; top: 330px; transform: rotate(6deg); }`;
  const corpo = `<div class="tk-fundo"></div>
<div id="${id}-num">3</div>
<div class="tk-ades claro" id="${id}-sel">sinais de alerta</div>
<div class="tk-h" id="${id}-t1">${pals('sinais de que o seu site')}</div>
<div class="tk-h" id="${id}-t2"><span class="pp" style="display:inline-block">está</span> ${mk('<span class="pp" style="display:inline-block">ESPANTANDO</span>')}</div>
${f1.html}<div class="tk-cortina" id="${id}-cort"></div>`;
  let js = f1.js;
  js += `tl.fromTo("#${id}-num",{yPercent:-120,rotation:-14},{yPercent:0,rotation:0,duration:.5,ease:"bounce.out"},0);
tl.fromTo("#${id}-fx1",{x:-1200},{x:0,duration:.45,ease:"expo.out"},0.15);
${pop(`#${id}-sel`, 0.45, { rot: 6 })}${subir(`#${id}-t1 .pp`, 0.3)}${subir(`#${id}-t2 .pp`, Math.max(0.5, espanta - 0.35))}${marcar(`#${id}-t2 .tk-mk`, espanta)}
tl.to("#${id}-num",{rotation:4,duration:.12,yoyo:true,repeat:3,ease:"sine.inOut"},${r2(espanta)});
${cortina(id, dur - 0.22)}`;
  return cena(id, css, corpo, js, dur);
}

// ---------- V1 · um sinal ----------
export function tkSinal({ id, dur, n, titulo, marca, tipo }) {
  let css = `${cssTK}
#${id}-n { left: 70px; top: 290px; font-size: 44px; padding: 10px 26px; transform: rotate(-4deg); }
#${id}-tit { position: absolute; left: 70px; top: 380px; width: 950px; font-size: 92px; }
#${id}-x { position: absolute; left: 820px; top: 270px; width: 120px; height: 120px; border-radius: 50%; background: ${TK.tinta}; color: ${TK.papel}; font: 900 74px/120px "Sans"; text-align: center; }`;
  let corpo = `<div class="tk-fundo"></div>
<div class="tk-ades" id="${id}-n">SINAL ${n}/3</div><div id="${id}-x">✕</div>
<div class="tk-h" id="${id}-tit">${pals(titulo)} ${mk(`<span class="pp" style="display:inline-block">${marca}</span>`)}</div>`;
  let js = `tl.fromTo("#${id}-n",{x:-500},{x:0,duration:.4,ease:"expo.out"},0);
${pop(`#${id}-x`, 0.25, { rot0: -90 })}${subir(`#${id}-tit .pp`, 0.1)}${marcar(`#${id}-tit .tk-mk`, 0.55)}`;
  const topoMock = 620;
  if (tipo === 'lento') {
    css += `#${id}-nav { left: 100px; top: ${topoMock}px; }
#${id}-ampulheta { position: absolute; left: 380px; top: 120px; width: 110px; height: 110px; border: 10px solid #ddd; border-top-color: ${TK.tinta}; border-radius: 50%; }
#${id}-cont { position: absolute; left: 0; right: 0; top: 270px; text-align: center; font: 700 34px ${MONO}; color: ${TK.tinta}; }
#${id}-cont span { position: absolute; left: 0; right: 0; opacity: 0; }
#${id}-fechou { left: 300px; top: 900px; transform: rotate(-3deg); background: ${TK.tinta}; color: ${TK.papel}; }`;
    const passos = 8;
    corpo += navegador(`${id}-nav`, 'sitedaempresa.com.br', `<div id="${id}-ampulheta"></div><div id="${id}-cont">${Array.from({ length: passos }, (_, i) => `<span>carregando… ${i + 1}s</span>`).join('')}</div>`, 880, 440) + `<div class="tk-ades" id="${id}-fechou">FECHOU A ABA</div>`;
    const fim = dur - 0.7;
    js += `tl.fromTo("#${id}-nav",{y:500,rotation:6},{y:0,rotation:-2,duration:.5,ease:"expo.out"},0.15);
tl.fromTo("#${id}-ampulheta",{rotation:0},{rotation:${Math.round(dur * 300)},duration:${r2(dur)},ease:"none"},0);\n`;
    for (let i = 0; i < passos; i++) {
      const t = 0.3 + i * (fim - 0.3) / passos;
      js += `tl.set("#${id}-cont span:nth-child(${i + 1})",{opacity:1},${r2(t)});`;
      if (i < passos - 1) js += `tl.set("#${id}-cont span:nth-child(${i + 1})",{opacity:0},${r2(0.3 + (i + 1) * (fim - 0.3) / passos)});\n`;
    }
    js += `\ntl.to("#${id}-nav",{y:900,rotation:18,duration:.4,ease:"power3.in"},${r2(fim)});
${pop(`#${id}-fechou`, fim + 0.15, { rot: -3 })}`;
  }
  if (tipo === 'quebrado') {
    css += `#${id}-cel { left: 330px; top: ${topoMock - 40}px; transform: scale(.8); transform-origin: 50% 0; }
#${id}-pg { position: absolute; left: 0; top: 0; width: 760px; }
#${id}-aviso { left: 640px; top: 760px; transform: rotate(5deg); background: ${TK.branco}; }`;
    corpo += celular(`${id}-cel`, `<div id="${id}-pg" style="position:absolute;left:0;top:40px;width:760px;height:900px">${siteVelho(`${id}-v`)}</div>`) + `<div class="tk-ades claro" id="${id}-aviso">zoom, arrasta, desiste</div>`;
    js += `tl.fromTo("#${id}-cel",{y:600,rotation:-8},{y:0,rotation:3,duration:.5,ease:"expo.out"},0.15);
tl.fromTo("#${id}-pg",{x:0,scale:1},{x:0,scale:1,duration:${r2(dur - 0.9)},ease:"none",keyframes:{x:[0,-120,-330,-180,-390,-250],scale:[1,1,.8,1.15,1,.9]}},0.6);
tl.to("#${id}-cel",{x:0,duration:.4,keyframes:{x:[0,-14,12,-8,5,0]},ease:"none"},${r2(dur * 0.5)});
${pop(`#${id}-aviso`, dur * 0.5, { rot: 5 })}tl.to("#${id}-cel,#${id}-aviso",{y:1100,duration:.35,ease:"power3.in"},${r2(dur - 0.35)});\n`;
  }
  if (tipo === 'contato') {
    css += `#${id}-nav { left: 100px; top: ${topoMock}px; }
#${id}-cur { position: absolute; left: 0; top: 0; width: 0; height: 0; border-left: 22px solid ${TK.tinta}; border-top: 14px solid transparent; border-bottom: 14px solid transparent; transform: rotate(-35deg); z-index: 4; }
#${id}-cade { left: 520px; top: 560px; transform: rotate(4deg); }`;
    corpo += navegador(`${id}-nav`, 'sitedaempresa.com.br', `<div style="position:absolute;inset:0;transform:scale(.9);transform-origin:0 0">${siteVelho(`${id}-v`)}</div><div id="${id}-cur"></div>`, 880, 440) + `<div class="tk-ades" id="${id}-cade">cadê o WhatsApp?</div>`;
    const cam = [[420, 300], [700, 60], [120, 120], [300, 320], [760, 330], [180, 60], [600, 200]];
    js += `tl.fromTo("#${id}-nav",{y:500,rotation:-6},{y:0,rotation:1.5,duration:.5,ease:"expo.out"},0.15);
tl.fromTo("#${id}-cur",{x:${cam[0][0]},y:${cam[0][1]}},{x:${cam[0][0]},y:${cam[0][1]},duration:${r2(dur - 0.9)},ease:"sine.inOut",keyframes:{x:[${cam.map(c => c[0])}],y:[${cam.map(c => c[1])}]}},0.5);
${pop(`#${id}-cade`, dur * 0.42, { rot: 4 })}tl.to("#${id}-nav,#${id}-cade",{y:1100,duration:.35,ease:"power3.in"},${r2(dur - 0.35)});\n`;
  }
  js += `tl.to("#${id}-n,#${id}-x,#${id}-tit",{x:-1100,duration:.3,ease:"power3.in",stagger:.03},${r2(dur - 0.32)});\n`;
  return cena(id, css, corpo, js, dur);
}

// ---------- V1 · solução: como deveria ser ----------
export function tkSolucao({ id, dur, deveria }) {
  const c = NICHOS.barbearia;
  const t1 = Math.min(2.2, deveria + 0.9), t2 = dur * 0.48, t3 = dur * 0.74;
  const css = `${cssTK}
#${id}-t { position: absolute; left: 70px; top: 300px; width: 950px; font-size: 92px; }
#${id}-nav { left: 60px; top: 560px; }
#${id}-cel { left: 610px; top: 520px; transform: scale(.78); transform-origin: 0 0; }
#${id}-ok1 { left: 90px; top: 1060px; transform: rotate(-3deg); }
#${id}-ok2 { left: 520px; top: 1060px; transform: rotate(3deg); background: ${TK.branco}; }
#${id}-zap { position: absolute; left: 120px; top: 640px; width: 560px; border: 5px solid ${TK.tinta}; border-radius: 26px 26px 26px 8px; background: #e7ffdb; box-shadow: 12px 12px 0 ${TK.tinta}; padding: 24px 30px; font: 400 28px/1.4 "Sans"; color: ${TK.tinta}; }
#${id}-zap b { display: block; font: 800 22px ${MONO}; letter-spacing: .06em; color: ${TK.verde}; margin-bottom: 10px; }
#${id}-zap small { display: block; text-align: right; font-size: 20px; opacity: .6; }`;
  const corpo = `<div class="tk-fundo"></div>
<div class="tk-h" id="${id}-t">${pals('Agora, olha como')} ${mk('<span class="pp" style="display:inline-block">deveria ser.</span>')}</div>
${ficticio(id)}
${navegador(`${id}-nav`, c.url, siteDesk('barbearia', `${id}-sd`), 880, 600)}
${celular(`${id}-cel`, siteMovel('barbearia', `${id}-sm`))}
<div class="tk-ades" id="${id}-ok1">abre na hora</div><div class="tk-ades" id="${id}-ok2">perfeito no celular</div>
<div id="${id}-zap"><b>WHATSAPP · NOVO CLIENTE</b>Olá! Vi o site e quero agendar um corte pra sábado.<small>agora ✓✓</small></div>
<div class="tk-cortina" id="${id}-cort"></div><div class="tk-cortina preta" id="${id}-cortp"></div>`;
  let js = `tl.fromTo("#${id}-cort",{scaleX:1,transformOrigin:"100% 50%"},{scaleX:0,duration:.3,ease:"power3.out"},0);
${subir(`#${id}-t .pp`, 0.1)}${marcar(`#${id}-t .tk-mk`, deveria)}
tl.fromTo("#${id}-nav",{y:900,rotation:8},{y:0,rotation:-1.5,duration:.55,ease:"expo.out"},${r2(t1 - 0.6)});
tl.fromTo("#${id}-sd",{y:0},{y:-380,duration:${r2(t2 - t1 + 0.4)},ease:"power2.inOut"},${r2(t1 + 0.2)});
${pop(`#${id}-ok1`, t1, { rot: -3 })}
tl.fromTo("#${id}-cel",{x:600,rotation:12},{x:0,rotation:3,duration:.5,ease:"expo.out"},${r2(t2)});
tl.to("#${id}-nav",{x:-60,scale:.94,duration:.5,ease:"power2.out"},${r2(t2)});
tl.fromTo("#${id}-sm",{y:0},{y:-280,duration:${r2(t3 - t2)},ease:"power2.inOut"},${r2(t2 + 0.3)});
${pop(`#${id}-ok2`, t2 + 0.2, { rot: 3 })}
tl.to("#${id}-sm .${id}-sm-bt",{scale:.9,duration:.1,yoyo:true,repeat:1},${r2(t3 - 0.25)});
tl.to("#${id}-nav,#${id}-cel,#${id}-ok1,#${id}-ok2",{opacity:.0,y:80,duration:.25,ease:"power2.in"},${r2(t3)});
tl.fromTo("#${id}-zap",{scale:.3,opacity:0,y:200,rotation:-10},{scale:1,opacity:1,y:0,rotation:-2,duration:.55,ease:"back.out(1.8)"},${r2(t3 + 0.15)});
${cortina(id, dur - 0.22, true)}`;
  return cena(id, css, corpo, js, dur);
}

// ---------- V2 · gancho: me diz o seu ramo ----------
export function tkRamosGancho({ id, dur, mostro }) {
  const ramos = ['barbearia', 'confeitaria', 'clínica', 'pet shop', 'academia', 'restaurante', 'oficina', 'advocacia', 'loja de roupa'];
  const css = `${cssTK}
#${id}-t1 { position: absolute; left: 70px; top: 300px; width: 950px; font-size: 120px; }
#${id}-janela { position: absolute; left: 70px; top: 600px; width: 940px; height: 170px; border: 5px solid ${TK.tinta}; border-radius: 26px; background: ${TK.branco}; box-shadow: 14px 14px 0 ${TK.tinta}; overflow: hidden; }
#${id}-rolo { position: absolute; left: 0; top: 0; width: 100%; }
#${id}-rolo div { height: 160px; font: 900 96px/160px "Sans"; text-align: center; letter-spacing: -.03em; }
#${id}-t2 { position: absolute; left: 70px; top: 850px; width: 950px; font-size: 64px; }
#${id}-seta { left: 760px; top: 520px; transform: rotate(8deg); }`;
  const lista = [...ramos, ...ramos, 'o seu?'];
  const corpo = `<div class="tk-fundo"></div>
<div class="tk-h" id="${id}-t1">${pals('Me diz o seu')} ${mk('<span class="pp" style="display:inline-block">ramo</span>')}</div>
<div id="${id}-janela"><div id="${id}-rolo">${lista.map(r => `<div>${r}</div>`).join('')}</div></div>
<div class="tk-ades" id="${id}-seta">gira!</div>
<div class="tk-h" id="${id}-t2">${pals('que eu te mostro como ficaria o seu site.')}</div>
<div class="tk-cortina" id="${id}-cort"></div>`;
  const parada = Math.min(dur - 0.6, mostro + 0.6);
  let js = `${subir(`#${id}-t1 .pp`, 0.05)}${marcar(`#${id}-t1 .tk-mk`, 0.5)}
tl.fromTo("#${id}-janela",{scaleY:0},{scaleY:1,duration:.35,ease:"back.out(2)"},0.2);
tl.fromTo("#${id}-rolo",{y:0},{y:${-(lista.length - 1) * 160},duration:${r2(parada - 0.3)},ease:"power3.inOut"},0.3);
tl.fromTo("#${id}-rolo div:last-child",{color:"${TK.tinta}"},{color:"${TK.laranja}",duration:.1},${r2(parada)});
${pop(`#${id}-seta`, 0.6, { rot: 8 })}${subir(`#${id}-t2 .pp`, mostro, { s: 0.04 })}
${cortina(id, dur - 0.22)}`;
  return cena(id, css, corpo, js, dur);
}

// ---------- V2 · ramos: corte seco a cada nicho ----------
export function tkRamos({ id, dur, tempos }) {
  const ordem = ['barbearia', 'confeitaria', 'clinica', 'pet', 'academia'];
  const fim = tempos.map((t, i) => (i < tempos.length - 1 ? tempos[i + 1] : dur));
  let css = `${cssTK}
.${id}-q { position: absolute; inset: 0; opacity: 0; }
.${id}-rot { left: 70px; top: 290px; font-size: 64px; padding: 14px 32px; }
.${id}-nav { left: 60px; top: 470px; }
.${id}-cel { left: 330px; top: 420px; transform: scale(.86); transform-origin: 50% 0; }`;
  let corpo = `<div class="tk-fundo"></div>${ficticio(id)}`;
  let js = '';
  ordem.forEach((n, i) => {
    const c = NICHOS[n];
    const q = `${id}-q${i}`;
    const t0 = Math.max(0, tempos[i] - 0.12), d = fim[i] - t0;
    const movel = i % 2 === 1;
    const aparelho = movel ? celular(`${q}-a`, siteMovel(n, `${q}-s`)) : navegador(`${q}-a`, c.url, siteDesk(n, `${q}-s`), 960, 640);
    corpo += `<div class="${id}-q" id="${q}"><div style="position:absolute;left:0;top:0;width:${W}px;height:240px;background:${c.acento};border-bottom:5px solid ${TK.tinta}"></div>
<div class="tk-ades ${id}-rot" id="${q}-r" style="background:${c.acento};color:${c.fundo === '#111111' ? '#fff' : c.fundo}">${c.rotulo}</div>
<div class="${movel ? `${id}-cel` : `${id}-nav`}" style="position:absolute">${aparelho}</div></div>`;
    const entradas = [
      `{x:-1100,rotation:-8},{x:0,rotation:-1.5`, `{y:1200,rotation:10},{y:0,rotation:2`, `{scale:.4,rotation:-12},{scale:1,rotation:1`, `{x:1100,rotation:8},{x:0,rotation:-2`, `{y:-1300,rotation:-6},{y:0,rotation:1.5`,
    ];
    js += `tl.set("#${q}",{opacity:1},${r2(t0)});\n`;
    if (i < ordem.length - 1) js += `tl.set("#${q}",{opacity:0},${r2(fim[i] - 0.1)});\n`;
    js += `tl.fromTo("#${q}-a",${entradas[i]},duration:.42,ease:"expo.out"},${r2(t0)});
${pop(`#${q}-r`, t0 + 0.05, { rot: i % 2 ? 3 : -3 })}tl.fromTo("#${q}-s",{y:0},{y:${movel ? -200 : -150},duration:${r2(Math.max(0.5, d - 0.7))},ease:"power2.inOut"},${r2(t0 + 0.6)});
tl.fromTo(".${q}-s-arte",{rotation:-6,scale:.9},{rotation:4,scale:1.04,duration:${r2(Math.max(0.6, d))},ease:"sine.inOut"},${r2(t0)});\n`;
  });
  return cena(id, css, corpo, js, dur);
}

// ---------- V2 · fecho: todos lado a lado ----------
export function tkGrade({ id, dur, seu }) {
  const ordem = ['barbearia', 'confeitaria', 'clinica', 'pet', 'academia'];
  const css = `${cssTK}
.${id}-c { position: absolute; top: 640px; transform-origin: 50% 100%; }
#${id}-t { position: absolute; left: 70px; top: 290px; width: 950px; font-size: 88px; }`;
  const pos = [[-120, -16, 0.62], [130, -8, 0.68], [350, 0, 0.74], [570, 8, 0.68], [820, 16, 0.62]];
  const corpo = `<div class="tk-fundo"></div>
<div class="tk-h" id="${id}-t">${pals('Feito do zero, com a cara do')} ${mk('<span class="pp" style="display:inline-block">seu negócio.</span>')}</div>
${ordem.map((n, i) => `<div class="${id}-c" id="${id}-c${i}" style="left:${pos[i][0]}px;z-index:${i === 2 ? 3 : i % 2 ? 2 : 1}">${celular(`${id}-cc${i}`, siteMovel(n, `${id}-s${i}`))}</div>`).join('')}
${ficticio(id)}<div class="tk-cortina" id="${id}-cort"></div>`;
  let js = `${subir(`#${id}-t .pp`, 0.05, { s: 0.04 })}${marcar(`#${id}-t .tk-mk`, seu)}`;
  pos.forEach(([x, rot, s], i) => {
    js += `tl.fromTo("#${id}-c${i}",{y:1300,rotation:${rot * 2},scale:${s}},{y:0,rotation:${rot},scale:${s},duration:.6,ease:"expo.out"},${r2(0.15 + Math.abs(i - 2) * 0.08)});
tl.fromTo("#${id}-s${i}",{y:0},{y:-220,duration:${r2(dur - 0.8)},ease:"sine.inOut"},0.6);\n`;
  });
  js += cortina(id, dur - 0.22);
  return cena(id, css, corpo, js, dur);
}

// ---------- V3 · gancho: orçamento em poucos segundos ----------
export function tkOrcGancho({ id, dur, virada }) {
  const css = `${cssTK}
#${id}-t1 { position: absolute; left: 70px; top: 300px; width: 950px; font-size: 92px; }
#${id}-t2 { position: absolute; left: 70px; top: 500px; width: 1000px; white-space: nowrap; font-size: 86px; }
#${id}-rel { position: absolute; left: 290px; top: 680px; width: 500px; height: 500px; border-radius: 50%; border: 6px solid ${TK.tinta}; background: ${TK.branco}; box-shadow: 14px 14px 0 ${TK.tinta}; }
#${id}-rel i { position: absolute; left: 50%; top: 50%; width: 8px; height: 200px; margin-left: -4px; margin-top: -200px; background: ${TK.tinta}; border-radius: 4px; transform-origin: 50% 100%; display: block; }
#${id}-rel b { position: absolute; left: 50%; top: 50%; width: 40px; height: 40px; margin: -20px; border-radius: 50%; background: ${TK.laranja}; border: 5px solid ${TK.tinta}; }
#${id}-fatia { position: absolute; inset: 22px; border-radius: 50%; background: conic-gradient(${TK.laranja} 0deg, ${TK.laranja} var(--a), rgba(0,0,0,0) var(--a)); --a: 0deg; }
#${id}-topo { position: absolute; left: 510px; top: 640px; width: 60px; height: 44px; border: 6px solid ${TK.tinta}; border-radius: 10px; background: ${TK.laranja}; }`;
  const corpo = `<div class="tk-fundo"></div>
<div class="tk-h" id="${id}-t1">${pals('Seu cliente pede um orçamento')}</div>
<div class="tk-h" id="${id}-t2">${mk('<span class="pp" style="display:inline-block">em poucos segundos.</span>')}</div>
<div id="${id}-topo"></div><div id="${id}-rel"><div id="${id}-fatia"></div><i></i><b></b></div>
<div class="tk-cortina" id="${id}-cort"></div>`;
  const js = `${subir(`#${id}-t1 .pp`, 0.05)}${subir(`#${id}-t2 .pp`, virada - 0.1)}${marcar(`#${id}-t2 .tk-mk`, virada + 0.15)}
tl.fromTo("#${id}-rel,#${id}-topo",{y:900},{y:0,duration:.55,ease:"expo.out",stagger:.04},0.15);
tl.fromTo("#${id}-rel i",{rotation:0},{rotation:${Math.round((dur - 0.4) * 140)},duration:${r2(dur - 0.4)},ease:"none"},0.3);
tl.fromTo("#${id}-fatia",{"--a":"0deg"},{"--a":"300deg",duration:${r2(dur - 0.4)},ease:"none"},0.3);
tl.to("#${id}-topo",{y:8,duration:.08,yoyo:true,repeat:1},${r2(virada)});
${cortina(id, dur - 0.22)}`;
  return cena(id, css, corpo, js, dur);
}

// ---------- V3 · fluxo: preenche, toca, chega no WhatsApp ----------
export function tkFluxo({ id, dur, preenche, toca, chega }) {
  const c = NICHOS.pet;
  const campos = [['Seu nome', 'Marina'], ['Nome do pet', 'Thor'], ['Serviço', 'Banho e tosa']];
  const css = `${cssTK}
#${id}-passos { position: absolute; left: 70px; top: 290px; width: 940px; display: flex; gap: 18px; }
.${id}-p { flex: 1; padding: 16px 10px; border: 4px solid ${TK.tinta}; border-radius: 16px; background: ${TK.branco}; font: 800 30px "Sans"; text-align: center; box-shadow: 6px 6px 0 ${TK.tinta}; }
.${id}-p span { display: block; font: 600 20px ${MONO}; opacity: .6; }
#${id}-cel { left: 330px; top: 430px; }
#${id}-form { position: absolute; inset: 0; background: ${c.fundo}; padding: 60px 26px 0; font-family: "Sans"; }
#${id}-form h4 { font: 900 34px/1 "Sans"; letter-spacing: -.03em; margin: 8px 0 22px; }
.${id}-f { margin-bottom: 16px; }
.${id}-f label { display: block; font: 600 13px ${MONO}; letter-spacing: .08em; text-transform: uppercase; margin-bottom: 6px; }
.${id}-f div { height: 54px; border: 3px solid ${TK.tinta}; border-radius: 14px; background: #fff; font: 500 20px/48px "Sans"; padding: 0 14px; }
#${id}-bt { margin-top: 22px; height: 64px; border-radius: 32px; background: ${c.acento}; color: #fff; font: 800 20px/64px "Sans"; text-align: center; border: 3px solid ${TK.tinta}; }
#${id}-toque { position: absolute; left: 160px; top: 520px; width: 70px; height: 70px; border-radius: 50%; border: 5px solid ${TK.laranja}; opacity: 0; }
#${id}-zap { position: absolute; inset: 0; background: #ece5dd; opacity: 0; }
#${id}-zap header { height: 110px; background: #128c7e; color: #fff; font: 700 22px "Sans"; padding: 62px 24px 0; }
#${id}-msg { position: absolute; left: 50px; right: 18px; top: 150px; background: #dcf8c6; border-radius: 16px 4px 16px 16px; padding: 16px 18px; font: 400 18px/1.45 "Sans"; color: #111; box-shadow: 0 2px 0 rgba(0,0,0,.12); }
#${id}-msg small { display: block; text-align: right; font-size: 14px; opacity: .55; }`;
  const corpo = `<div class="tk-fundo"></div>
<div id="${id}-passos">${['Preenche', 'Toca', 'WhatsApp'].map((p, i) => `<div class="${id}-p" id="${id}-p${i}"><span>passo ${i + 1}</span>${p}</div>`).join('')}</div>
${ficticio(id)}
${celular(`${id}-cel`, `<div id="${id}-form"><div style="font:800 20px 'Sans'">${c.nome}</div><h4>Agende o banho<br>do seu pet</h4>
${campos.map(([l, v], i) => `<div class="${id}-f"><label>${l}</label><div id="${id}-c${i}">${letras(v)}</div></div>`).join('')}
<div id="${id}-bt">Enviar pelo WhatsApp</div><div id="${id}-toque"></div></div>
<div id="${id}-zap"><header>Patas &amp; Cia</header><div id="${id}-msg">Olá! Quero agendar um banho.<br>Nome: Marina<br>Pet: Thor<br>Serviço: Banho e tosa<small>agora ✓✓</small></div></div>`)}`;
  let js = `tl.fromTo(".${id}-p",{y:-300,opacity:0},{y:0,opacity:1,duration:.45,stagger:.06,ease:"back.out(1.6)"},0);
tl.fromTo("#${id}-cel",{y:1200,rotation:8},{y:0,rotation:-2,duration:.55,ease:"expo.out"},0.1);\n`;
  const realce = (i, t) => `tl.to("#${id}-p${i}",{backgroundColor:"${TK.laranja}",scale:1.06,duration:.2,ease:"power2.out"},${r2(t)});\n` + (i > 0 ? `tl.to("#${id}-p${i - 1}",{backgroundColor:"${TK.branco}",scale:1,duration:.2},${r2(t)});\n` : '');
  js += realce(0, preenche);
  const janela = Math.max(0.6, toca - preenche - 0.2);
  let cursor = preenche;
  campos.forEach(([, v], i) => {
    const passo = Math.min(0.07, janela / campos.length / v.length);
    js += digitar(`#${id}-c${i}`, v.length, cursor, passo);
    cursor += v.length * passo + 0.05;
  });
  js += realce(1, toca);
  js += `tl.to("#${id}-bt",{scale:.92,duration:.1,yoyo:true,repeat:1},${r2(toca + 0.15)});
tl.fromTo("#${id}-toque",{scale:.3,opacity:1},{scale:2.2,opacity:0,duration:.5,ease:"power2.out",immediateRender:false},${r2(toca + 0.15)});
tl.to("#${id}-zap",{opacity:1,duration:.15},${r2(chega - 0.15)});
tl.to("#${id}-form",{opacity:0,duration:.01},${r2(chega)});
tl.fromTo("#${id}-msg",{scale:.4,opacity:0,y:40},{scale:1,opacity:1,y:0,duration:.45,ease:"back.out(1.8)"},${r2(chega)});\n`;
  js += realce(2, chega - 0.1);
  js += `tl.to("#${id}-cel",{rotation:2,duration:${r2(dur - chega)},ease:"sine.inOut"},${r2(chega)});\n`;
  return cena(id, css, corpo, js, dur);
}

// ---------- V3 · oferta em adesivos ----------
export function tkOferta({ id, dur, segunda }) {
  const css = `${cssTK}
.${id}-card { position: absolute; left: 90px; width: 900px; padding: 40px 46px; border: 5px solid ${TK.tinta}; border-radius: 28px; box-shadow: 14px 14px 0 ${TK.tinta}; }
.${id}-card b { display: block; font: 900 72px/0.98 "Sans"; letter-spacing: -.03em; }
.${id}-card span { display: block; margin-top: 14px; font: 500 30px "Sans"; }
#${id}-c1 { top: 330px; background: ${TK.branco}; transform: rotate(-2deg); }
#${id}-c2 { top: 650px; background: ${TK.laranja}; transform: rotate(1.5deg); }
#${id}-nota { position: absolute; left: 90px; width: 900px; top: 1010px; text-align: center; font: 500 24px ${MONO}; color: ${TK.suave}; }`;
  const corpo = `<div class="tk-fundo"></div>
<div class="${id}-card" id="${id}-c1"><b>Sem mensalidade obrigatória</b><span>no desenvolvimento do seu site</span></div>
<div class="${id}-card" id="${id}-c2"><b>1 mês de manutenção grátis</b><span>pra começar com tudo funcionando</span></div>
<div id="${id}-nota">Condições conforme a proposta comercial.</div>`;
  const js = `tl.fromTo("#${id}-c1",{x:-1200,rotation:-14},{x:0,rotation:-2,duration:.5,ease:"expo.out"},0.1);
tl.fromTo("#${id}-c2",{x:1200,rotation:14},{x:0,rotation:1.5,duration:.5,ease:"expo.out"},${r2(segunda)});
tl.fromTo("#${id}-nota",{opacity:0},{opacity:1,duration:.4},${r2(segunda + 0.4)});
tl.to("#${id}-c1,#${id}-c2,#${id}-nota",{y:-1500,duration:.35,ease:"power3.in",stagger:.04},${r2(dur - 0.38)});\n`;
  return cena(id, css, corpo, js, dur);
}

// ---------- CTA: comentário + cartão final ----------
export function tkCta({ id, dur, comente, fimFala, palavra = 'SITE', digitados = ['SITE'], titulo = ['Comente'] }) {
  const fim = Math.min(dur - 2.2, fimFala + 0.15);
  const css = `${cssTK}
#${id}-caixa { position: absolute; left: 70px; top: 520px; width: 940px; height: 120px; border: 5px solid ${TK.tinta}; border-radius: 60px; background: ${TK.branco}; box-shadow: 10px 10px 0 ${TK.tinta}; display: flex; align-items: center; padding: 0 30px; gap: 22px; }
#${id}-caixa i { width: 66px; height: 66px; border-radius: 50%; background: ${TK.laranja}; border: 4px solid ${TK.tinta}; display: block; }
#${id}-txt { position: relative; flex: 1; height: 60px; font: 700 44px/60px "Sans"; }
#${id}-txt > div { position: absolute; left: 0; top: 0; }
#${id}-env { width: 74px; height: 74px; border-radius: 50%; background: ${TK.tinta}; }
#${id}-t1 { position: absolute; left: 70px; top: 300px; width: 950px; font-size: 92px; }
#${id}-grande { position: absolute; left: 0; width: ${W}px; top: ${palavra.length > 5 ? 760 : 720}px; white-space: nowrap; text-align: center; font: 900 ${palavra.length > 5 ? 160 : 250}px/1 "Sans"; letter-spacing: -.04em; color: ${TK.laranja}; -webkit-text-stroke: 14px ${TK.tinta}; paint-order: stroke fill; }
#${id}-ou { left: 300px; top: 1010px; transform: rotate(-2deg); background: ${TK.branco}; font-size: 32px; }
#${id}-final { position: absolute; inset: 0; background: ${TK.tinta}; opacity: 0; }
#${id}-logo { position: absolute; left: 0; width: ${W}px; top: 640px; text-align: center; font: 900 170px/1 "Sans"; letter-spacing: -.03em; color: ${TK.papel}; }
#${id}-barra { position: absolute; left: 290px; top: 830px; width: 500px; height: 22px; background: ${TK.laranja}; transform-origin: 0 50%; }
#${id}-slogan { position: absolute; left: 90px; width: 900px; top: 900px; text-align: center; font: 700 48px/1.12 "Sans"; color: ${TK.papel}; }
#${id}-acao { position: absolute; left: 90px; width: 900px; top: 1060px; text-align: center; font: 600 26px ${MONO}; letter-spacing: .1em; text-transform: uppercase; color: ${TK.laranja}; }`;
  const fx = faixa(`${id}-fx`, `${titulo[0].toUpperCase()} ${palavra}  ✦  CHAME NO DIRECT`, 1300, -3, dur, -1);
  const corpo = `<div class="tk-fundo"></div><div id="${id}-cam" style="position:absolute;inset:0">
<div class="tk-h" id="${id}-t1">${pals('Quer ver como ficaria o')} ${mk('<span class="pp" style="display:inline-block">seu?</span>')}</div>
<div id="${id}-caixa"><i></i><div id="${id}-txt">${digitados.map((d, k) => `<div id="${id}-d${k}">${letras(d)}</div>`).join('')}</div><div id="${id}-env"></div></div>
<div id="${id}-grande">${palavra}</div>
<div class="tk-ades" id="${id}-ou">ou chama no direct</div></div>
<div id="${id}-final"><div id="${id}-logo">RNCWEB</div><div id="${id}-barra"></div>
<div id="${id}-slogan">Sites feitos do zero<br>pro seu negócio.</div><div id="${id}-acao">${titulo[0]} ${palavra} · chame no direct</div>${fx.html}</div>`;
  const inicioDig = Math.max(0.5, comente - 0.4 - digitados.length * 0.75);
  let js = fx.js + `tl.fromTo("#${id}-cam",{scale:1},{scale:1.07,duration:${r2(fim)},ease:"sine.inOut"},0);
tl.fromTo("#${id}-logo",{scale:1},{scale:1.08,duration:${r2(dur - fim)},ease:"sine.out",immediateRender:false},${r2(fim + 0.6)});
tl.fromTo("#${id}-grande",{y:0},{y:-24,duration:.6,yoyo:true,repeat:${Math.max(1, Math.floor((fim - comente) / 0.6))},ease:"sine.inOut",immediateRender:false},${r2(comente + 0.45)});
${subir(`#${id}-t1 .pp`, 0.05)}${marcar(`#${id}-t1 .tk-mk`, 0.5)}
tl.fromTo("#${id}-caixa",{y:500,scale:.7},{y:0,scale:1,duration:.5,ease:"back.out(1.6)"},0.15);\n`;
  digitados.forEach((d, k) => {
    const t0 = inicioDig + k * 0.75;
    js += digitar(`#${id}-d${k}`, d.length, t0, Math.min(0.06, 0.45 / d.length));
    if (k < digitados.length - 1) js += `tl.set("#${id}-d${k}",{opacity:0},${r2(t0 + 0.7)});\n`;
  });
  js += `tl.to("#${id}-env",{backgroundColor:"${TK.laranja}",scale:.85,duration:.1,yoyo:true,repeat:1},${r2(comente - 0.1)});
tl.fromTo("#${id}-grande",{scale:3,opacity:0,rotation:-10},{scale:1,opacity:1,rotation:-3,duration:.45,ease:"expo.out"},${r2(comente)});
${pop(`#${id}-ou`, comente + 0.6, { rot: -2 })}
tl.to("#${id}-final",{opacity:1,duration:.01},${r2(fim)});
tl.fromTo("#${id}-final",{clipPath:"circle(0% at 50% 45%)"},{clipPath:"circle(130% at 50% 45%)",duration:.6,ease:"expo.out"},${r2(fim)});
tl.fromTo("#${id}-logo",{y:120,opacity:0},{y:0,opacity:1,duration:.5,ease:"expo.out"},${r2(fim + 0.15)});
tl.fromTo("#${id}-barra",{scaleX:0},{scaleX:1,duration:.45,ease:"expo.out"},${r2(fim + 0.35)});
tl.fromTo("#${id}-slogan,#${id}-acao",{y:40,opacity:0},{y:0,opacity:1,duration:.45,stagger:.12,ease:"expo.out"},${r2(fim + 0.5)});\n`;
  return cena(id, css, corpo, js, dur);
}

// ---------- legendas: caixa branca, palavra atual em laranja ----------
export function tkLegendas({ id, dur, falas, mudo = [] }) {
  const css = `
#root { background: transparent; }
.${id}-g { position: absolute; left: 140px; width: 650px; top: 1130px; text-align: center; opacity: 0; }
.${id}-g > b { display: inline-block; padding: 10px 18px; border: 4px solid ${TK.tinta}; border-radius: 16px; background: #fff; box-shadow: 6px 6px 0 ${TK.tinta}; font: 800 48px/1.15 "Sans"; color: ${TK.tinta}; }
.${id}-g span { display: inline-block; padding: 0 .08em; border-radius: 8px; }`;
  let corpo = '';
  let js = '';
  let g = 0;
  for (const f of falas) {
    const grupos = [];
    let atual = [];
    f.palavras.forEach((p, i) => {
      atual.push(p);
      if (/[,.?:!]$/.test(p.w) || atual.map(x => x.w).join(' ').length > 15 || i === f.palavras.length - 1) { grupos.push(atual); atual = []; }
    });
    grupos.forEach((gr, gi) => {
      if (mudo.some(([a, b]) => gr[0].t0 >= a && gr[0].t0 < b)) return;
      const gid = `${id}-g${g++}`;
      const prox = grupos[gi + 1];
      const t0 = gr[0].t0, t1 = Math.min(gr[gr.length - 1].t1 + 0.12, prox ? prox[0].t0 - 0.06 : 1e9);
      corpo += `<div class="${id}-g" id="${gid}"><b>${gr.map((p, j) => `<span id="${gid}-${j}">${p.w}</span>`).join(' ')}</b></div>`;
      js += `tl.fromTo("#${gid}",{opacity:0,scale:.7,rotation:-3},{opacity:1,scale:1,rotation:0,duration:.16,ease:"back.out(2.4)"},${r2(t0 - 0.04)});
tl.to("#${gid}",{opacity:0,duration:.06},${r2(t1)});\n`;
      gr.forEach((p, j) => {
        js += `tl.fromTo("#${gid}-${j}",{backgroundColor:"rgba(255,90,31,0)"},{backgroundColor:"rgba(255,90,31,1)",duration:.06},${r2(p.t0)});
tl.to("#${gid}-${j}",{backgroundColor:"rgba(255,90,31,0)",duration:.1},${r2(Math.max(p.t1, p.t0 + 0.12))});\n`;
      });
    });
  }
  return cena(id, css, corpo, js, dur);
}

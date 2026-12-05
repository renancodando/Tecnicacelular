import { COR, W, H, cena, navegador, celular, vid, palavras, poeira, semente, r2 } from './base.mjs';

// entrada de palavras subindo do desfoque; usada em quase todo título
const surgir = (sel, t, o = {}) =>
  `tl.fromTo("${sel}",{yPercent:${o.y ?? 105},opacity:0,filter:"blur(14px)"},{yPercent:0,opacity:1,filter:"blur(0px)",duration:${o.d ?? 0.55},stagger:${o.s ?? 0.07},ease:"power3.out"},${r2(t)});\n`;
const sumir = (sel, t, d = 0.3) => `tl.to("${sel}",{opacity:0,y:-30,filter:"blur(10px)",duration:${d},ease:"power2.in"},${r2(t)});\n`;

function atmosfera(id, dur, n = 26, s = 3) {
  const p = poeira(id, n, dur, s);
  const html = `<div class="full fundo"></div>
<div class="feixe" id="${id}-f1" style="left:120px;top:-400px;transform:rotate(18deg)"></div>
<div class="feixe" id="${id}-f2" style="left:640px;top:-500px;transform:rotate(-14deg);opacity:.7"></div>
${p.html}`;
  const js = `tl.fromTo("#${id}-f1",{x:-60,opacity:.5},{x:80,opacity:1,duration:${r2(dur)},ease:"sine.inOut"},0);
tl.fromTo("#${id}-f2",{x:40,opacity:.35},{x:-90,opacity:.8,duration:${r2(dur)},ease:"sine.inOut"},0);
${p.js}`;
  return { html, js };
}

// ---------- GANCHO A: a mensagem que nunca chega ----------
export function ganchoA({ id, dur, frase }) {
  const a = atmosfera(id, dur);
  const corte = frase * 0.5;
  const css = `
#${id}-l1 { top: 318px; }
#${id}-l2 { top: 376px; font-size: 168px; line-height: 1; }
#${id}-l3 { top: 548px; font-size: 150px; line-height: 1; }
#${id}-cel { left: 330px; top: 800px; }
#${id}-aura { left: 140px; top: 640px; width: 800px; height: 900px; background: radial-gradient(closest-side, rgba(217,160,106,.32), rgba(217,160,106,0)); }
#${id}-chat { position: absolute; inset: 0; background: linear-gradient(#17120d, #0d0b09 60%); }
#${id}-topo { position: absolute; left: 0; right: 0; top: 0; height: 150px; padding: 76px 28px 0; display: flex; gap: 16px; align-items: center; border-bottom: 1px solid rgba(217,160,106,.18); }
#${id}-av { width: 54px; height: 54px; border-radius: 50%; background: linear-gradient(135deg, #3b2c1f, #8a6240); }
#${id}-nome { font: 600 30px "Sans"; color: ${COR.creme}; }
#${id}-status { font: 400 28px "Sans"; color: ${COR.ouro}; margin-top: 4px; position: relative; height: 34px; }
#${id}-status span { position: absolute; left: 0; top: 0; white-space: nowrap; }
#${id}-bolha { position: absolute; left: 28px; top: 190px; width: 130px; height: 64px; border-radius: 32px 32px 32px 8px; background: #2a2018; display: flex; gap: 10px; align-items: center; justify-content: center; }
#${id}-bolha i { width: 14px; height: 14px; border-radius: 50%; background: ${COR.ouroClaro}; display: block; }
#${id}-vazio { position: absolute; left: 0; right: 0; top: 330px; text-align: center; font: 400 28px "Sans"; color: rgba(244,233,221,.66); letter-spacing: .12em; text-transform: uppercase; }
#${id}-mascara { background: linear-gradient(rgba(11,10,9,0) 1300px, rgba(11,10,9,.96) 1500px); }
#${id}-x { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }`;
  const corpo = `${a.html}
<div class="obj" id="${id}-aura"></div>
<div class="palco"><div class="obj" id="${id}-cam" style="left:0;top:0;width:${W}px;height:${H}px">
${celular(`${id}-cel`, `<div id="${id}-chat"><div id="${id}-topo"><div id="${id}-av"></div><div><div id="${id}-nome">Novo cliente</div><div id="${id}-status"><span id="${id}-st1">digitando…</span><span id="${id}-st2" style="opacity:0">saiu da conversa</span></div></div></div>
<div id="${id}-bolha"><i id="${id}-d1"></i><i id="${id}-d2"></i><i id="${id}-d3"></i></div><div id="${id}-vazio">nenhuma mensagem</div></div>`)}
</div></div>
<div class="full" id="${id}-mascara" data-layout-ignore></div>
<div class="bloco rotulo" id="${id}-l1">${palavras('Sua empresa pode estar')}</div>
<div class="bloco italico ouro" id="${id}-l2">${palavras('perdendo')}</div>
<div class="bloco serifa" id="${id}-l3">${palavras('clientes.')}</div>`;
  let js = a.js;
  js += `tl.fromTo("#${id}-l2,#${id}-l3",{scale:1.07},{scale:1,duration:1.4,ease:"expo.out"},0);
tl.fromTo("#${id}-l1",{scale:1.12,opacity:.6},{scale:1,opacity:1,duration:1.2,ease:"expo.out"},0);
tl.fromTo("#${id}-cel",{rotationX:16,rotationY:-14,z:40,y:90,scale:1.12},{rotationX:8,rotationY:-4,z:110,y:20,scale:1.12,duration:${r2(dur)},ease:"power2.out"},0);
tl.fromTo("#${id}-aura",{opacity:.7,scale:.9},{opacity:1,scale:1.05,duration:${r2(corte + 0.4)},ease:"sine.inOut"},0);
tl.fromTo("#${id}-vazio",{opacity:0},{opacity:0,duration:0.01},0);\n`;
  const ciclos = Math.floor(corte / 0.9);
  for (let k = 0; k < 3; k++)
    js += `tl.fromTo("#${id}-d${k + 1}",{y:0,opacity:.35},{y:-10,opacity:1,duration:.3,yoyo:true,repeat:${Math.max(1, ciclos * 2 - 1)},ease:"sine.inOut"},${r2(0.15 * k)});\n`;
  js += `tl.to("#${id}-bolha",{scale:.3,opacity:0,filter:"blur(8px)",duration:.45,ease:"power3.in"},${r2(corte)});
tl.to("#${id}-st1",{opacity:0,duration:.2},${r2(corte + 0.2)});
tl.to("#${id}-st2",{opacity:1,duration:.3},${r2(corte + 0.3)});
tl.to("#${id}-vazio",{opacity:1,duration:.5},${r2(corte + 0.5)});
tl.to("#${id}-aura",{opacity:.25,duration:.8},${r2(corte + 0.4)});
tl.to("#${id}-l2",{color:"${COR.brilho}",textShadow:"0 0 40px rgba(255,190,120,.55)",duration:.4,yoyo:true,repeat:1},${r2(corte)});\n`;
  return cena(id, css, corpo, js, dur);
}

// ---------- GANCHO B: ele pesquisa você ----------
export function ganchoB({ id, dur, frase }) {
  const a = atmosfera(id, dur, 22, 5);
  const consulta = 'assistência técnica perto de mim';
  const virada = frase * 0.55;
  const css = `
#${id}-l1 { top: 330px; font-size: 64px; line-height: 1.12; }
#${id}-l2 { top: 478px; left: 0; width: 1080px; white-space: nowrap; font-size: 116px; line-height: 1.02; }
#${id}-busca { left: 120px; top: 660px; width: 840px; height: 118px; border-radius: 59px; background: rgba(251,238,226,.96); display: flex; align-items: center; padding: 0 40px; gap: 26px; color: #1d1b19; font: 400 40px "Sans";
  box-shadow: 0 40px 90px rgba(0,0,0,.55), 0 0 0 2px rgba(217,160,106,.5); }
#${id}-lupa { width: 40px; height: 40px; border: 5px solid ${COR.ouroEscuro ?? '#9b6c43'}; border-radius: 50%; position: relative; flex: none; }
#${id}-lupa:after { content: ""; position: absolute; width: 5px; height: 18px; background: #9b6c43; right: -9px; bottom: -14px; transform: rotate(-45deg); border-radius: 3px; }
#${id}-txt span { opacity: 0; }
#${id}-cursor { width: 3px; height: 46px; background: ${COR.ouro}; display: inline-block; vertical-align: middle; }
#${id}-res { left: 120px; top: 806px; width: 840px; }
.${id}-r { height: 86px; margin-bottom: 18px; border-radius: 22px; background: rgba(28,22,18,.75); border: 1px solid rgba(217,160,106,.22); display: flex; align-items: center; gap: 22px; padding: 0 26px; }
.${id}-r b { width: 46px; height: 46px; border-radius: 12px; background: rgba(217,160,106,.25); display: block; flex: none; }
.${id}-r u { height: 16px; border-radius: 8px; background: rgba(244,233,221,.22); display: block; }`;
  const letras = [...consulta].map((c, i) => `<span id="${id}-c${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  const res = [0, 1, 2].map(i => `<div class="${id}-r" id="${id}-r${i}"><b></b><div style="flex:1"><u style="width:${[62, 48, 70][i]}%"></u><u style="width:${[36, 52, 30][i]}%;margin-top:12px;opacity:.6"></u></div></div>`).join('');
  const corpo = `${a.html}
<div class="bloco serifa" id="${id}-l1">${palavras('Antes de te chamar,')}<br>${palavras('seu cliente faz uma coisa:')}</div>
<div class="bloco italico ouro" id="${id}-l2" style="opacity:0">${palavras('pesquisa você.')}</div>
<div class="obj" id="${id}-busca"><div id="${id}-lupa"></div><div id="${id}-txt">${letras}</div></div>
<div class="obj" id="${id}-res">${res}</div>`;
  let js = a.js;
  [...consulta].forEach((_, i) => { js += `tl.set("#${id}-c${i}",{opacity:1},${r2(i < 12 ? 0 : (i - 12) * 0.045)});\n`; });
  js += `tl.fromTo("#${id}-busca",{y:0,scale:1.04},{y:-10,scale:1,duration:1.2,ease:"expo.out"},0);
tl.fromTo("#${id}-r0,#${id}-r1,#${id}-r2",{opacity:0,y:60,rotationX:-50},{opacity:1,y:0,rotationX:0,duration:.6,stagger:.12,ease:"power3.out"},1.1);
tl.to("#${id}-l1",{opacity:.35,duration:.4},${r2(virada)});
tl.set("#${id}-l2",{opacity:1},${r2(virada)});
${surgir(`#${id}-l2 .pal`, virada, { s: 0.12 })}
tl.to("#${id}-r1",{borderColor:"${COR.ouro}",boxShadow:"0 0 40px rgba(217,160,106,.45)",scale:1.04,duration:.4},${r2(virada + 0.3)});\n`;
  return cena(id, css, corpo, js, dur);
}

// ---------- GANCHO C: o site faz isso ----------
export function ganchoC({ id, dur, frase, virada = frase * 0.62, l1 = ['Esse site foi feito para', 'uma assistência técnica.'], l2 = 'Olha o que ele faz.', url = 'rncweb · assistência técnica', video = 'assist_desk_explode', entrada = 0.2, movel = false }) {
  const a = atmosfera(id, dur, 18, 9);
  const css = `
#${id}-l1 { top: 312px; font-size: 62px; line-height: 1.12; }
#${id}-l2 { top: 470px; left: 0; width: 1080px; white-space: nowrap; font-size: 98px; line-height: 1; opacity: 0; }
#${id}-nav { left: ${movel ? 330 : 60}px; top: ${movel ? 620 : 650}px; }`;
  const aparelho = movel ? celular(`${id}-nav`, vid(`${id}-v`, video, 0, dur, entrada)) : navegador(`${id}-nav`, url, vid(`${id}-v`, video, 0, dur, entrada));
  const corpo = `${a.html}
<div class="palco">${aparelho}</div>
<div class="bloco serifa" id="${id}-l1">${l1.map(x => palavras(x)).join('<br>')}</div>
<div class="bloco italico ouro" id="${id}-l2">${palavras(l2)}</div>`;
  let js = a.js;
  js += movel
    ? `tl.fromTo("#${id}-nav",{rotationY:-20,rotationX:8,y:160,scale:.84},{rotationY:-6,rotationX:3,y:0,scale:.9,duration:${r2(dur)},ease:"power2.out"},0);\n`
    : `tl.fromTo("#${id}-nav",{rotationY:-22,rotationX:10,z:-120,scale:1.05},{rotationY:-6,rotationX:4,z:60,scale:1.08,duration:${r2(dur)},ease:"power2.out"},0);\n`;
  js += `${surgir(`#${id}-l1 .pal`, 0.05, { s: 0.05 })}tl.to("#${id}-l1",{opacity:.3,duration:.3},${r2(virada)});
tl.set("#${id}-l2",{opacity:1},${r2(virada)});
${surgir(`#${id}-l2 .pal`, virada, { s: 0.1 })}`;
  return cena(id, css, corpo, js, dur);
}

// ---------- PROBLEMA: a jornada de busca ----------
export function problema({ id, dur, frase }) {
  const a = atmosfera(id, dur, 20, 4);
  const consultas = ['assistência técnica perto de mim', 'clínica de estética', 'restaurante aberto agora'];
  const fase2 = frase * 0.52;
  const css = `
#${id}-l1 { top: 316px; }
#${id}-l2 { top: 372px; font-size: 76px; line-height: 1.1; }
#${id}-l3 { top: 330px; font-size: 92px; line-height: 1; opacity: 0; }
#${id}-l4 { top: 432px; font-size: 176px; line-height: 1; opacity: 0; }
#${id}-busca { left: 100px; top: 690px; width: 880px; height: 112px; border-radius: 56px; background: rgba(251,238,226,.96); display: flex; align-items: center; padding: 0 38px; gap: 24px; color: #1d1b19; font: 400 38px "Sans"; box-shadow: 0 40px 90px rgba(0,0,0,.55); }
#${id}-lupa { width: 38px; height: 38px; border: 5px solid #9b6c43; border-radius: 50%; position: relative; flex: none; }
#${id}-lupa:after { content: ""; position: absolute; width: 5px; height: 17px; background: #9b6c43; right: -9px; bottom: -13px; transform: rotate(-45deg); border-radius: 3px; }
#${id}-txt { position: relative; flex: 1; height: 50px; }
#${id}-txt > div { position: absolute; left: 0; top: 0; white-space: nowrap; }
#${id}-txt span { opacity: 0; }
#${id}-res { left: 100px; top: 838px; width: 880px; perspective: 1400px; }
.${id}-r { height: 112px; margin-bottom: 20px; border-radius: 24px; background: rgba(28,22,18,.82); border: 1px solid rgba(217,160,106,.22); display: flex; align-items: center; gap: 24px; padding: 0 28px; transform-origin: 50% 0; }
.${id}-r b { width: 64px; height: 64px; border-radius: 16px; background: linear-gradient(135deg, rgba(217,160,106,.35), rgba(217,160,106,.1)); display: block; flex: none; }
.${id}-r u { height: 18px; border-radius: 9px; background: rgba(244,233,221,.22); display: block; }
.${id}-r em { display: flex; gap: 6px; margin-top: 14px; }
.${id}-r em i { width: 16px; height: 16px; border-radius: 3px; background: rgba(243,201,149,.65); display: block; transform: rotate(45deg) scale(.75); }
#${id}-toque { left: 700px; top: 1000px; width: 120px; height: 120px; border-radius: 50%; border: 4px solid ${COR.ouroClaro}; opacity: 0; }
#${id}-luz { background: radial-gradient(60% 40% at 50% 62%, rgba(255,224,179,.95), rgba(255,224,179,0)); opacity: 0; }`;
  let letras = '';
  consultas.forEach((q, k) => {
    letras += `<div id="${id}-q${k}">${[...q].map((c, i) => `<span id="${id}-q${k}c${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</div>`;
  });
  const res = [0, 1, 2].map(i => `<div class="${id}-r" id="${id}-r${i}"><b></b><div style="flex:1"><u style="width:${[64, 50, 72][i]}%"></u><em><i></i><i></i><i></i><i></i><i style="opacity:.35"></i></em></div></div>`).join('');
  const corpo = `${a.html}
<div class="bloco rotulo" id="${id}-l1">${palavras('Hoje, quando alguém precisa')}</div>
<div class="bloco serifa" id="${id}-l2">${palavras('de um produto ou serviço…')}</div>
<div class="bloco serifa" id="${id}-l3">${palavras('a primeira coisa é')}</div>
<div class="bloco italico ouro" id="${id}-l4">${palavras('pesquisar.')}</div>
<div class="obj" id="${id}-busca"><div id="${id}-lupa"></div><div id="${id}-txt">${letras}</div></div>
<div class="obj" id="${id}-res">${res}</div>
<div class="obj" id="${id}-toque"></div>
<div class="full" id="${id}-luz"></div>`;
  let js = a.js;
  js += surgir(`#${id}-l1 .pal`, 0.05, { s: 0.05 }) + surgir(`#${id}-l2 .pal`, 0.3, { s: 0.06 });
  js += `tl.fromTo("#${id}-busca",{opacity:0,y:50,scale:.94},{opacity:1,y:0,scale:1,duration:.6,ease:"expo.out"},0.15);\n`;
  const total = fase2 + 0.6;
  const janelas = [total * 0.5, total * 0.25, total * 0.25];
  consultas.forEach((q, k) => {
    const janela = janelas[k];
    const t0 = 0.35 + janelas.slice(0, k).reduce((a, b) => a + b, 0);
    const passo = Math.min(0.045, (janela * 0.6) / q.length);
    [...q].forEach((_, i) => { js += `tl.set("#${id}-q${k}c${i}",{opacity:1},${r2(t0 + i * passo)});\n`; });
    if (k < consultas.length - 1) js += `tl.to("#${id}-q${k}",{opacity:0,y:-24,duration:.18},${r2(t0 + janela - 0.18)});\n`;
  });
  js += `tl.fromTo(".${id}-r",{opacity:0,y:70,rotationX:-60},{opacity:1,y:0,rotationX:0,duration:.7,stagger:.13,ease:"power3.out"},${r2(fase2 - 0.5)});
tl.to("#${id}-l1,#${id}-l2",{opacity:0,y:-30,filter:"blur(10px)",duration:.3},${r2(fase2 - 0.1)});
tl.set("#${id}-l3,#${id}-l4",{opacity:1},${r2(fase2)});
${surgir(`#${id}-l3 .pal`, fase2, { s: 0.05 })}${surgir(`#${id}-l4 .pal`, fase2 + 0.35, { s: 0.1, d: 0.7 })}
tl.to("#${id}-r1",{borderColor:"${COR.ouro}",boxShadow:"0 0 50px rgba(217,160,106,.5)",scale:1.03,duration:.35},${r2(dur - 1.15)});
tl.fromTo("#${id}-toque",{opacity:.9,scale:.3},{opacity:0,scale:1.6,duration:.6,ease:"power2.out",immediateRender:false},${r2(dur - 1.0)});
tl.to("#${id}-r1",{scale:9,y:-120,opacity:.0,duration:.55,ease:"expo.in"},${r2(dur - 0.6)});
tl.fromTo("#${id}-luz",{opacity:0},{opacity:1,duration:.5,ease:"power2.in",immediateRender:false},${r2(dur - 0.5)});\n`;
  return cena(id, css, corpo, js, dur);
}

// ---------- VIRADA: revelação da marca ----------
export function virada({ id, dur, marca, rotulo = 'E é aqui que entra a' }) {
  const letras = [...'RNCWEB'];
  const css = `
#${id}-luz { background: radial-gradient(60% 40% at 50% 50%, rgba(255,224,179,.95), rgba(255,224,179,0)); }
#${id}-l0 { top: 640px; }
#${id}-logo, #${id}-brilho { position: absolute; left: 0; width: ${W}px; top: 800px; text-align: center; font: 800 168px/1 "Sans"; letter-spacing: .03em; color: ${COR.creme}; }
#${id}-brilho { background: linear-gradient(100deg, rgba(255,224,179,0) 40%, rgba(255,236,205,.95) 50%, rgba(255,224,179,0) 60%); background-size: 300% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; }
#${id}-halo { left: 140px; top: 640px; width: 800px; height: 520px; background: radial-gradient(closest-side, rgba(217,160,106,.28), rgba(217,160,106,0)); }
#${id}-logo span { display: inline-block; }
#${id}-linha { position: absolute; left: 160px; top: 1040px; width: 760px; height: 2px; background: linear-gradient(90deg, rgba(217,160,106,0), ${COR.ouro}, rgba(217,160,106,0)); transform-origin: 50% 50%; }
#${id}-sub { top: 1080px; font-size: 30px; }
#${id}-anel { left: 140px; top: 560px; width: 800px; height: 800px; border-radius: 50%; border: 1.5px solid rgba(217,160,106,.35); }`;
  const a = atmosfera(id, dur, 30, 12);
  const corpo = `${a.html}
<div class="obj" id="${id}-anel"></div>
<div class="bloco rotulo" id="${id}-l0">${palavras(rotulo)}</div>
<div class="obj" id="${id}-halo"></div>
<div id="${id}-logo">${letras.map((c, i) => `<span id="${id}-g${i}">${c}</span>`).join('')}</div>
<div id="${id}-brilho" data-layout-ignore>RNCWEB</div>
<div id="${id}-linha"></div>
<div class="bloco rotulo" id="${id}-sub" style="color:${COR.suave};font-size:28px;letter-spacing:.2em">Sites profissionais e personalizados</div>
<div class="full" id="${id}-luz"></div>`;
  let js = a.js;
  js += `tl.fromTo("#${id}-luz",{opacity:1},{opacity:0,duration:.5,ease:"power2.out"},0);
${surgir(`#${id}-l0 .pal`, 0.1, { s: 0.06 })}
tl.fromTo("#${id}-g0,#${id}-g1,#${id}-g2,#${id}-g3,#${id}-g4,#${id}-g5",{y:90,opacity:0,filter:"blur(18px)",scale:1.2},{y:0,opacity:1,filter:"blur(0px)",scale:1,duration:.7,stagger:.05,ease:"expo.out"},${r2(marca - 0.12)});
tl.fromTo("#${id}-brilho",{backgroundPosition:"100% 0"},{backgroundPosition:"0% 0",duration:1.1,ease:"power2.inOut"},${r2(marca + 0.35)});
tl.fromTo("#${id}-halo",{opacity:0,scale:.6},{opacity:1,scale:1,duration:1,ease:"expo.out"},${r2(marca)});
tl.fromTo("#${id}-linha",{scaleX:0},{scaleX:1,duration:.9,ease:"expo.out"},${r2(marca)});
tl.fromTo("#${id}-anel",{scale:.4,opacity:0},{scale:1.25,opacity:0,duration:1.6,ease:"expo.out",keyframes:{opacity:[0,.9,0]}},${r2(marca)});
tl.fromTo("#${id}-sub",{opacity:0,scale:1.15},{opacity:1,scale:1,duration:.9,ease:"expo.out"},${r2(marca + 0.3)});
tl.to("#${id}-l0",{opacity:.0,duration:.3},${r2(marca + 0.5)});
tl.to("#${id}-logo,#${id}-brilho,#${id}-linha,#${id}-sub,#${id}-halo",{scale:.86,opacity:0,filter:"blur(12px)",duration:.4,ease:"power3.in"},${r2(dur - 0.4)});\n`;
  return cena(id, css, corpo, js, dur);
}

// ---------- DEMONSTRAÇÃO: os sites reais rodando ----------
export function demo({ id, dur, tomadas }) {
  const a = atmosfera(id, dur, 16, 21);
  const n = tomadas.length;
  const fatia = dur / n;
  let css = `
.${id}-tit { position: absolute; left: 90px; width: 900px; top: 300px; text-align: center; }
.${id}-tit .rotulo { display: block; }
.${id}-tit .serifa { display: block; font-size: 84px; line-height: 1.05; margin-top: 18px; }
.${id}-tit .italico { color: ${COR.ouroClaro}; }
.${id}-cena { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; opacity: 0; }
#${id}-risco { position: absolute; left: -300px; top: 0; width: 260px; height: ${H}px; background: linear-gradient(90deg, rgba(255,224,179,0), rgba(255,224,179,.55), rgba(255,224,179,0)); filter: blur(24px); opacity: 0; }`;
  let corpo = a.html;
  let js = a.js;
  tomadas.forEach((tm, k) => {
    const t0 = k * fatia;
    const d = fatia + (k < n - 1 ? 0.12 : 0);
    const cid = `${id}-s${k}`;
    let dentro = '';
    if (tm.tipo === 'nav') {
      dentro = navegador(`${cid}-nav`, tm.url, vid(`${cid}-v`, tm.video, t0, d, tm.entrada));
      css += `#${cid}-nav { left: 60px; top: ${tm.top ?? 690}px; }`;
      js += `tl.fromTo("#${cid}-nav",{rotationY:${tm.ry0 ?? -24},rotationX:9,z:-220,scale:1.02},{rotationY:${tm.ry1 ?? -8},rotationX:4,z:${tm.z1 ?? 40},scale:${tm.s1 ?? 1.06},duration:${r2(d)},ease:"power2.out"},${r2(t0)});\n`;
      if (tm.celular) {
        dentro += celular(`${cid}-cel`, vid(`${cid}-vc`, tm.celular, t0, d, tm.entradaCel ?? 0));
        css += `#${cid}-cel { left: 650px; top: 840px; }`;
        js += `tl.fromTo("#${cid}-cel",{x:220,rotationY:-28,scale:.56,z:200,opacity:0},{x:0,rotationY:-12,scale:.62,z:260,opacity:1,duration:${r2(Math.min(1, d * 0.6))},ease:"expo.out"},${r2(t0 + 0.15)});\n`;
      }
    } else if (tm.tipo === 'tela') {
      dentro = navegador(`${cid}-nav`, tm.url, vid(`${cid}-v`, tm.video, t0, d, tm.entrada));
      css += `#${cid}-nav { left: 60px; top: 700px; }`;
      js += `tl.fromTo("#${cid}-nav",{scale:1.0,rotationX:0,z:0},{scale:1.32,z:0,duration:${r2(d)},ease:"power1.inOut"},${r2(t0)});\n`;
    } else if (tm.tipo === 'trio') {
      const pos = [[95, -26, 0.68, 0], [330, 0, 0.78, 140], [565, 26, 0.68, 0]];
      tm.videos.forEach((v, j) => {
        dentro += celular(`${cid}-c${j}`, vid(`${cid}-v${j}`, v.video, t0, d, v.entrada));
        css += `#${cid}-c${j} { left: ${pos[j][0]}px; top: 690px; z-index: ${j === 1 ? 3 : 1}; }`;
        js += `tl.fromTo("#${cid}-c${j}",{y:${300 + j * 60},rotationY:${pos[j][1] * 1.6},scale:${pos[j][2]},z:${pos[j][3]},opacity:0},{y:0,rotationY:${pos[j][1]},scale:${pos[j][2]},z:${pos[j][3]},opacity:1,duration:.8,ease:"expo.out"},${r2(t0 + j * 0.07)});\n`;
      });
    }
    corpo += `<div class="${id}-cena" id="${cid}"><div class="palco">${dentro}</div>
<div class="${id}-tit" id="${cid}-tit"><span class="rotulo">${palavras(tm.rotulo)}</span><span class="serifa">${palavras(tm.titulo)} <span class="italico">${palavras(tm.destaque)}</span></span></div></div>`;
    js += `tl.fromTo("#${cid}",{opacity:0},{opacity:1,duration:.14,ease:"none"},${r2(t0)});
${surgir(`#${cid}-tit .pal`, t0 + 0.08, { s: 0.05, d: 0.5 })}`;
    if (k < n - 1) js += `tl.to("#${cid}",{opacity:0,x:-140,duration:.16,ease:"power2.in"},${r2(t0 + fatia - 0.04)});
tl.fromTo("#${id}-risco",{x:0,opacity:1},{x:${W + 600},opacity:0,duration:.32,ease:"power2.inOut",immediateRender:false},${r2(t0 + fatia - 0.16)});\n`;
  });
  corpo += `<div id="${id}-risco"></div>`;
  return cena(id, css, corpo, js, dur);
}

// ---------- SERVIÇOS: formulário vira pedido no WhatsApp ----------
export function servicos({ id, dur, palavrasTempo, itens = ['Sites institucionais', 'Lojas virtuais', 'Catálogos', 'Agendamentos', 'Pedidos no WhatsApp'], bolha }) {
  const a = atmosfera(id, dur, 16, 31);
  const tempos = palavrasTempo ?? itens.map((_, i) => 0.2 + i * (dur * 0.8) / itens.length);
  const css = `
#${id}-lista { position: absolute; left: 90px; width: 900px; top: 296px; text-align: center; }
.${id}-i { display: block; font-size: 58px; line-height: 70px; color: rgba(244,233,221,.32); }
.${id}-i.ult { color: rgba(243,201,149,.35); }
#${id}-cel { left: 110px; top: 700px; }
#${id}-bolha { left: 360px; top: 740px; width: 470px; border-radius: 34px 34px 8px 34px; background: #f5ede3; color: #1d1b19; padding: 30px 34px 26px; box-shadow: 0 50px 100px rgba(0,0,0,.6); font: 400 25px/1.4 "Sans"; }
#${id}-bolha .cab { display: flex; align-items: center; gap: 12px; font: 600 22px "Sans"; color: #1f7a4a; letter-spacing: .08em; text-transform: uppercase; margin-bottom: 14px; }
#${id}-bolha .cab i { width: 16px; height: 16px; border-radius: 50%; background: #25d366; display: block; }
#${id}-bolha p { margin: 0; }
#${id}-bolha .hora { text-align: right; font-size: 24px; color: #6d655d; margin-top: 8px; }
#${id}-mascara { background: linear-gradient(rgba(11,10,9,0) 1180px, rgba(11,10,9,.95) 1360px); }`;
  const corpo = `${a.html}
<div class="palco">${celular(`${id}-cel`, vid(`${id}-v`, 'assist_mob_form', 0, dur, 0.1))}
<div class="obj" id="${id}-bolha"><div class="cab"><i></i>WhatsApp · novo pedido</div><p><b>Olá, RNCWEB!</b> Gostaria de solicitar um orçamento.</p><p style="margin-top:10px">Nome: Marina Alves<br>Aparelho: iPhone<br>Problema: Tela trincada</p><div class="hora">agora ✓✓</div></div></div>
<div class="full" id="${id}-mascara" data-layout-ignore></div>
<div id="${id}-lista">${itens.map((t, i) => `<span class="serifa ${id}-i ${i === itens.length - 1 ? 'ult' : ''}" id="${id}-i${i}">${t}</span>`).join('')}</div>`;
  let js = a.js;
  js += `tl.fromTo(".${id}-i",{opacity:0,y:30},{opacity:1,y:0,duration:.4,stagger:.05,ease:"power2.out"},0);
tl.fromTo("#${id}-cel",{rotationY:24,rotationX:10,y:180,z:-100},{rotationY:10,rotationX:6,y:0,z:0,duration:1.1,ease:"expo.out"},0);
tl.to("#${id}-cel",{rotationY:4,duration:${r2(dur - 1.1)},ease:"sine.inOut"},1.1);\n`;
  tempos.forEach((t, i) => {
    const ultimo = i === itens.length - 1;
    js += `tl.to("#${id}-i${i}",{color:"${ultimo ? COR.ouroClaro : COR.creme}",scale:1.06,duration:.25,ease:"power2.out"},${r2(t)});
tl.to("#${id}-i${i}",{scale:1,color:"${ultimo ? COR.ouroClaro : 'rgba(244,233,221,.78)'}",duration:.4},${r2(t + 0.3)});\n`;
    if (ultimo) js += `tl.to("#${id}-i${i}",{fontStyle:"italic",duration:.01},${r2(t)});\n`;
  });
  const tb = bolha ?? Math.max(1.4, dur * 0.38);
  js += `tl.fromTo("#${id}-bolha",{opacity:0,scale:.4,x:-160,y:120,rotationZ:-8},{opacity:1,scale:1,x:0,y:0,rotationZ:0,duration:.75,ease:"back.out(1.6)"},${r2(tb)});\n`;
  return cena(id, css, corpo, js, dur);
}

// ---------- DIFERENCIAL: galeria em 3D e mergulho ----------
export function diferencial({ id, dur, troca, galeria, foco }) {
  const a = atmosfera(id, dur, 20, 41);
  const css = `
#${id}-parede { left: -460px; top: 360px; width: 2000px; height: 1700px; }
.${id}-ladrilho { position: absolute; width: 600px; height: 375px; border-radius: 18px; overflow: hidden; box-shadow: 0 30px 70px rgba(0,0,0,.6), 0 0 0 1px rgba(217,160,106,.3); background: #111; }
.${id}-ladrilho video { position: absolute; left: 0; top: 0; width: 600px; height: 375px; object-fit: cover; }
#${id}-veu { background: linear-gradient(rgba(11,10,9,.9) 0px, rgba(11,10,9,.55) 520px, rgba(11,10,9,0) 760px, rgba(11,10,9,0) 1150px, rgba(11,10,9,.9) 1500px); }
#${id}-l1 { top: 312px; font-size: 76px; line-height: 1.1; }
#${id}-l1 .italico { color: ${COR.ouroClaro}; }
#${id}-l2 { top: 300px; font-size: 62px; line-height: 1.12; opacity: 0; }
#${id}-l3 { top: 456px; font-size: 118px; line-height: 1.02; opacity: 0; }
#${id}-foco { left: 60px; top: 780px; opacity: 0; }`;
  let parede = '';
  galeria.forEach((g, i) => {
    const col = i % 3, lin = Math.floor(i / 3);
    parede += `<div class="${id}-ladrilho" style="left:${col * 640 + (lin % 2) * 120}px;top:${lin * 415}px">${vid(`${id}-g${i}`, g.video, 0, troca + 0.4, g.entrada)}</div>`;
  });
  const corpo = `${a.html}
<div class="palco"><div class="obj" id="${id}-parede">${parede}</div>
${navegador(`${id}-foco`, foco.url, vid(`${id}-fv`, foco.video, troca - 0.2, dur - troca + 0.2, foco.entrada))}</div>
<div class="full" id="${id}-veu"></div>
<div class="bloco serifa" id="${id}-l1">${palavras('Seu negócio merece')}<br>${palavras('mais do que')} <span class="italico">${palavras('uma página.')}</span></div>
<div class="bloco serifa" id="${id}-l2">${palavras('Merece uma experiência')}<br>${palavras('que faça as pessoas')}</div>
<div class="bloco italico ouro" id="${id}-l3">${palavras('escolherem')}<br>${palavras('você.')}</div>`;
  let js = a.js;
  js += `tl.fromTo("#${id}-parede",{rotationX:32,rotationZ:-11,z:-300,y:160,x:0},{rotationX:26,rotationZ:-8,z:-80,y:-260,x:-120,duration:${r2(troca - 0.25)},ease:"none"},0);
${surgir(`#${id}-l1 .pal`, 0.1, { s: 0.06 })}
tl.to("#${id}-parede",{z:900,opacity:0,duration:.45,ease:"expo.in"},${r2(troca - 0.25)});
tl.to("#${id}-l1",{opacity:0,y:-40,filter:"blur(10px)",duration:.3},${r2(troca - 0.25)});
tl.fromTo("#${id}-foco",{opacity:0,scale:.6,z:-400,rotationY:18},{opacity:1,scale:.94,z:0,rotationY:-4,duration:.8,ease:"expo.out"},${r2(troca - 0.1)});
tl.to("#${id}-foco",{scale:1.0,rotationY:4,duration:${r2(dur - troca - 0.7)},ease:"sine.inOut"},${r2(troca + 0.7)});
tl.set("#${id}-l2,#${id}-l3",{opacity:1},${r2(troca)});
${surgir(`#${id}-l2 .pal`, troca, { s: 0.05 })}${surgir(`#${id}-l3 .pal`, troca + (dur - troca) * 0.48, { s: 0.14, d: 0.8 })}
tl.to("#${id}-l3",{textShadow:"0 0 60px rgba(255,190,120,.45)",duration:.6},${r2(troca + (dur - troca) * 0.48 + 0.4)});\n`;
  return cena(id, css, corpo, js, dur);
}

// ---------- OFERTA ----------
export function oferta({ id, dur, segunda }) {
  const a = atmosfera(id, dur, 18, 51);
  const css = `
#${id}-l0 { top: 316px; }
.${id}-card { position: absolute; left: 130px; width: 820px; border-radius: 34px; padding: 36px 46px; background: linear-gradient(160deg, rgba(40,30,22,.92), rgba(18,14,11,.92)); border: 1.5px solid rgba(217,160,106,.45); box-shadow: 0 50px 100px rgba(0,0,0,.55); }
.${id}-card .n { font: 400 30px "Sans"; letter-spacing: .3em; color: ${COR.ouro}; text-transform: uppercase; }
.${id}-card .t { font-size: 70px; line-height: 1.04; margin-top: 12px; }
.${id}-card .s { font: 300 30px "Sans"; color: ${COR.suave}; margin-top: 12px; }
#${id}-c1 { top: 388px; }
#${id}-c2 { top: 712px; }
#${id}-nota { top: 1040px; font: 300 28px "Sans"; color: rgba(244,233,221,.55); }`;
  const corpo = `${a.html}
<div class="bloco rotulo" id="${id}-l0">Condição RNCWEB</div>
<div class="${id}-card" id="${id}-c1"><div class="n">01</div><div class="t serifa">Sem mensalidade <span class="italico ouro">obrigatória</span></div><div class="s">no desenvolvimento do seu site</div></div>
<div class="${id}-card" id="${id}-c2"><div class="n">02</div><div class="t serifa">1 mês de manutenção <span class="italico ouro">grátis</span></div><div class="s">para começar com tudo funcionando</div></div>
<div class="bloco" id="${id}-nota">Condições conforme a proposta comercial.</div>`;
  let js = a.js;
  js += `tl.fromTo("#${id}-l0",{opacity:0,scale:1.15},{opacity:1,scale:1,duration:.8,ease:"expo.out"},0);
tl.fromTo("#${id}-c1",{opacity:0,y:120,rotationX:-35,transformPerspective:1600},{opacity:1,y:0,rotationX:0,duration:.8,ease:"expo.out"},0.05);
tl.fromTo("#${id}-c2",{opacity:0,y:120,rotationX:-35,transformPerspective:1600},{opacity:1,y:0,rotationX:0,duration:.8,ease:"expo.out"},${r2(segunda)});
tl.fromTo("#${id}-nota",{opacity:0},{opacity:1,duration:.6},${r2(segunda + 0.5)});
tl.to("#${id}-c1",{scale:.97,opacity:.75,duration:.5},${r2(segunda)});\n`;
  return cena(id, css, corpo, js, dur);
}

// ---------- CTA + cartão final ----------
export function cta({ id, dur, comente, fimFala }) {
  const a = atmosfera(id, dur, 30, 61);
  const fim = Math.min(dur - 2.4, fimFala + 0.15);
  const css = `
#${id}-l1 { top: 312px; font-size: 70px; line-height: 1.1; }
#${id}-l1 .italico { color: ${COR.ouroClaro}; }
#${id}-com { left: 110px; top: 640px; width: 860px; border-radius: 30px; background: rgba(24,19,15,.9); border: 1.5px solid rgba(217,160,106,.35); padding: 30px 34px; box-shadow: 0 40px 90px rgba(0,0,0,.55); }
#${id}-linha { display: flex; align-items: center; gap: 22px; }
#${id}-av { width: 70px; height: 70px; border-radius: 50%; background: linear-gradient(135deg, #6b4c33, ${COR.ouro}); flex: none; }
#${id}-campo { flex: 1; height: 76px; border-radius: 38px; border: 1.5px solid rgba(244,233,221,.2); display: flex; align-items: center; padding: 0 30px; font: 600 40px "Sans"; color: ${COR.creme}; position: relative; }
#${id}-ph { position: absolute; left: 30px; font: 400 32px "Sans"; color: rgba(244,233,221,.4); }
#${id}-txt span { opacity: 0; }
#${id}-env { width: 76px; height: 76px; border-radius: 50%; background: ${COR.ouro}; flex: none; position: relative; }
#${id}-env:after { content: ""; position: absolute; left: 25px; top: 22px; border-left: 30px solid #1d1b19; border-top: 16px solid transparent; border-bottom: 16px solid transparent; }
#${id}-grande { top: 840px; font-size: 92px; line-height: 1; }
#${id}-site { top: 950px; font: 800 230px/1 "Sans"; letter-spacing: .06em; color: ${COR.ouroClaro}; text-shadow: 0 0 60px rgba(255,190,120,.35); }
#${id}-dm { left: 290px; top: 1180px; }
#${id}-fim { opacity: 0; }
#${id}-logo { position: absolute; left: 0; width: ${W}px; top: 720px; text-align: center; font: 800 160px/1 "Sans"; letter-spacing: .03em; color: ${COR.creme}; }
#${id}-traco { position: absolute; left: 240px; top: 940px; width: 600px; height: 2px; background: linear-gradient(90deg, rgba(217,160,106,0), ${COR.ouro}, rgba(217,160,106,0)); }
#${id}-slogan { top: 980px; font-size: 64px; line-height: 1.12; }
#${id}-slogan .italico { color: ${COR.ouroClaro}; }
#${id}-acao { top: 1160px; font-size: 28px; letter-spacing: .16em; }`;
  const corpo = `${a.html}
<div id="${id}-ato1">
<div class="bloco serifa" id="${id}-l1">${palavras('Quer ver como ficaria')}<br>${palavras('o site da')} <span class="italico">${palavras('sua empresa?')}</span></div>
<div class="obj" id="${id}-com"><div id="${id}-linha"><div id="${id}-av"></div><div id="${id}-campo"><span id="${id}-ph">Adicione um comentário…</span><span id="${id}-txt"><span id="${id}-t0">S</span><span id="${id}-t1">I</span><span id="${id}-t2">T</span><span id="${id}-t3">E</span></span></div><div id="${id}-env"></div></div></div>
<div class="bloco serifa" id="${id}-grande">${palavras('Comente')}</div>
<div class="bloco" id="${id}-site">${palavras('SITE')}</div>
<div class="chip" id="${id}-dm"><i></i>ou envie uma mensagem</div>
</div>
<div class="full" id="${id}-fim">
<div id="${id}-logo">RNCWEB</div><div id="${id}-traco"></div>
<div class="bloco serifa" id="${id}-slogan">${palavras('Sites que fazem as pessoas')}<br><span class="italico">${palavras('escolherem você.')}</span></div>
<div class="bloco rotulo" id="${id}-acao">Comente SITE · chame no direct</div>
</div>`;
  let js = a.js;
  js += `${surgir(`#${id}-l1 .pal`, 0.05, { s: 0.05 })}
tl.fromTo("#${id}-com",{opacity:0,y:80,scale:.95},{opacity:1,y:0,scale:1,duration:.7,ease:"expo.out"},0.3);
tl.fromTo("#${id}-grande,#${id}-site,#${id}-dm",{opacity:0},{opacity:0,duration:.01},0);\n`;
  const tt = comente - 0.9;
  for (let i = 0; i < 4; i++) js += `tl.set("#${id}-t${i}",{opacity:1},${r2(tt + i * 0.12)});\n`;
  js += `tl.set("#${id}-ph",{opacity:0},${r2(tt)});
tl.fromTo("#${id}-env",{scale:1},{scale:.82,duration:.12,yoyo:true,repeat:1},${r2(tt + 0.6)});
tl.set("#${id}-grande,#${id}-site",{opacity:1},${r2(comente)});
${surgir(`#${id}-grande .pal`, comente, { d: 0.45 })}
tl.fromTo("#${id}-site .pal",{scale:2.2,opacity:0,filter:"blur(20px)"},{scale:1,opacity:1,filter:"blur(0px)",duration:.5,ease:"expo.out"},${r2(comente + 0.15)});
tl.to("#${id}-l1",{opacity:.25,duration:.3},${r2(comente)});
tl.to("#${id}-com",{y:-60,opacity:.55,scale:.94,duration:.5,ease:"power2.out"},${r2(comente)});
tl.fromTo("#${id}-dm",{opacity:0,y:40},{opacity:1,y:0,duration:.5,ease:"expo.out"},${r2(comente + 1.1)});
tl.to("#${id}-ato1",{opacity:0,scale:.92,filter:"blur(14px)",duration:.45,ease:"power3.in"},${r2(fim)});
tl.to("#${id}-fim",{opacity:1,duration:.2},${r2(fim + 0.3)});
tl.fromTo("#${id}-logo",{opacity:0,y:60,scale:1.12,filter:"blur(16px)"},{opacity:1,y:0,scale:1,filter:"blur(0px)",duration:1.0,ease:"expo.out"},${r2(fim + 0.3)});
tl.fromTo("#${id}-traco",{scaleX:0},{scaleX:1,duration:.9,ease:"expo.out"},${r2(fim + 0.6)});
${surgir(`#${id}-slogan .pal`, fim + 0.75, { s: 0.06 })}
tl.fromTo("#${id}-acao",{opacity:0},{opacity:1,duration:.5},${r2(fim + 0.9)});\n`;
  return cena(id, css, corpo, js, dur);
}

// ---------- LEGENDAS: frase por frase, palavra atual em ouro ----------
export function legendas({ id, dur, falas, mudo = [], estreita = false }) {
  const css = `
#root { background: transparent; }
#${id}-faixa { position: absolute; left: 0; top: 1060px; width: ${W}px; height: 240px; background: linear-gradient(rgba(6,5,4,0), rgba(6,5,4,.55) 40%, rgba(6,5,4,.55) 70%, rgba(6,5,4,0)); }
.${id}-g { position: absolute; left: ${estreita ? 150 : 190}px; width: ${estreita ? 630 : 700}px; top: 1112px; text-align: center; font: 700 54px/1.18 "Sans"; color: #fff; text-shadow: 0 4px 24px rgba(0,0,0,.8); opacity: 0; }
.${id}-g span { display: inline-block; margin: 0 .07em; }`;
  let corpo = `<div id="${id}-faixa"></div>`;
  let js = `tl.fromTo("#${id}-faixa",{opacity:1},{opacity:1,duration:.01},0);\n`;
  let g = 0;
  for (const f of falas) {
    const grupos = [];
    let atual = [];
    f.palavras.forEach((p, i) => {
      atual.push(p);
      const quebra = /[,.?:!]$/.test(p.w) || atual.map(x => x.w).join(' ').length > 17 || i === f.palavras.length - 1;
      if (quebra) { grupos.push(atual); atual = []; }
    });
    grupos.forEach((gr, gi) => {
      if (mudo.some(([a, b]) => gr[0].t0 >= a && gr[0].t0 < b)) return;
      const gid = `${id}-g${g++}`;
      const prox = grupos[gi + 1];
      const t0 = gr[0].t0, t1 = Math.min(gr[gr.length - 1].t1 + 0.12, prox ? prox[0].t0 - 0.1 : 1e9);
      corpo += `<div class="${id}-g" id="${gid}">${gr.map((p, j) => `<span id="${gid}-${j}">${p.w}</span>`).join(' ')}</div>`;
      js += `tl.fromTo("#${gid}",{opacity:0,y:18,scale:.96},{opacity:1,y:0,scale:1,duration:.14,ease:"power2.out"},${r2(t0 - 0.04)});
tl.to("#${gid}",{opacity:0,duration:.08},${r2(t1)});\n`;
      gr.forEach((p, j) => {
        js += `tl.fromTo("#${gid}-${j}",{color:"#ffffff",y:0},{color:"${COR.ouroClaro}",y:-4,duration:.08},${r2(p.t0)});
tl.to("#${gid}-${j}",{color:"#ffffff",y:0,duration:.12},${r2(Math.max(p.t1, p.t0 + 0.12))});\n`;
      });
    });
  }
  return cena(id, css, corpo, js, dur);
}


// RNCWEB · peças visuais compartilhadas entre as cenas (paleta, tipografia, dispositivos, atmosfera)
export const W = 1080;
export const H = 1920;
export const FPS = 60;

export const COR = {
  fundo: '#0b0a09',
  quente: '#1c140d',
  ouro: '#d9a06a',
  ouroClaro: '#f3c995',
  brilho: '#ffe0b3',
  creme: '#fbeee2',
  texto: '#f4e9dd',
  suave: 'rgba(244,233,221,.72)',
  linha: 'rgba(217,160,106,.42)',
};

export const fontes = `
@font-face { font-family: "Serifa"; src: url("assets/fonts/noto-serif-display.woff2") format("woff2"); font-weight: 100 900; }
@font-face { font-family: "Serifa"; src: url("assets/fonts/noto-serif-display-italico.woff2") format("woff2"); font-style: italic; font-weight: 100 900; }
@font-face { font-family: "Sans"; src: url("assets/fonts/outfit.woff2") format("woff2"); font-weight: 100 900; }`;

// pseudo-aleatório com semente, o contrato não aceita Math.random solto
export function semente(s) {
  return () => {
    s |= 0; s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const r2 = n => Math.round(n * 1000) / 1000;

// estilos que toda cena usa; prefixados pelo id da cena para não vazar
export function cssBase(p) {
  return `${fontes}
#root { position: absolute; inset: 0; overflow: hidden; background: ${COR.fundo}; color: ${COR.texto}; font-family: "Sans", sans-serif; }
#root .full { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; }
#root .fundo { background: radial-gradient(120% 70% at 50% 42%, ${COR.quente} 0%, #0d0b09 55%, #060504 100%); }
#root .palco { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; perspective: 2400px; perspective-origin: 50% 45%; }
#root .obj { position: absolute; transform-style: preserve-3d; }
#root .rotulo { font-family: "Sans"; font-weight: 500; font-size: 30px; letter-spacing: .32em; text-transform: uppercase; color: ${COR.ouro}; }
#root .serifa { font-family: "Serifa", serif; font-weight: 400; letter-spacing: -0.015em; }
#root .italico { font-family: "Serifa", serif; font-style: italic; font-weight: 400; }
#root .ouro { color: ${COR.ouroClaro}; }
#root .bloco { position: absolute; left: 130px; width: 820px; text-align: center; }
#root .pal { display: inline-block; will-change: transform, opacity; }
#root .navegador { position: absolute; width: 960px; height: 652px; border-radius: 22px; overflow: hidden; background: #141210;
  box-shadow: 0 60px 120px rgba(0,0,0,.65), 0 0 0 1.5px rgba(217,160,106,.35), inset 0 1px 0 rgba(255,255,255,.06); }
#root .navegador .barra { position: absolute; left: 0; top: 0; right: 0; height: 52px; background: linear-gradient(#1d1915, #15120f); display: flex; align-items: center; gap: 12px; padding: 0 22px; }
#root .navegador .barra i { width: 13px; height: 13px; border-radius: 50%; background: rgba(244,233,221,.18); display: block; }
#root .navegador .barra b { margin-left: 18px; flex: 1; height: 30px; border-radius: 15px; background: rgba(255,255,255,.06); color: rgba(244,233,221,.62); font: 400 17px "Sans"; display: flex; align-items: center; padding-left: 18px; letter-spacing: .02em; }
#root .navegador .tela { position: absolute; left: 0; top: 52px; width: 960px; height: 600px; overflow: hidden; }
#root .navegador video, #root .navegador .tela > .v { position: absolute; left: 0; top: 0; width: 960px; height: 600px; object-fit: cover; }
#root .celular { position: absolute; width: 420px; height: 880px; border-radius: 64px; background: #0e0c0a; padding: 14px;
  box-shadow: 0 70px 120px rgba(0,0,0,.7), 0 0 0 2px #3a2c1f, 0 0 0 4px rgba(217,160,106,.45), inset 0 0 0 2px #000; }
#root .celular .tela { position: absolute; left: 14px; top: 14px; width: 392px; height: 852px; border-radius: 51px; overflow: hidden; background: #000; }
#root .celular video { position: absolute; left: 0; top: 0; width: 392px; height: 852px; object-fit: cover; }
#root .celular .ilha { position: absolute; left: 50%; top: 26px; width: 118px; height: 34px; margin-left: -59px; border-radius: 20px; background: #000; z-index: 3; }
#root .celular .reflexo, #root .navegador .reflexo { position: absolute; inset: 0; pointer-events: none; z-index: 4;
  background: linear-gradient(115deg, rgba(255,255,255,.10) 0%, rgba(255,255,255,0) 32%, rgba(255,255,255,0) 70%, rgba(255,224,179,.06) 100%); }
#root .sombra { position: absolute; border-radius: 50%; background: radial-gradient(closest-side, rgba(0,0,0,.75), rgba(0,0,0,0)); }
#root .chip { position: absolute; display: inline-flex; align-items: center; gap: 14px; padding: 16px 28px; border-radius: 40px;
  background: rgba(20,16,12,.72); border: 1.5px solid ${COR.linha}; color: ${COR.creme}; font: 500 30px "Sans"; letter-spacing: .04em; backdrop-filter: blur(6px); }
#root .chip i { width: 12px; height: 12px; border-radius: 50%; background: ${COR.ouro}; box-shadow: 0 0 18px ${COR.ouro}; display: block; }
#root .feixe { position: absolute; width: 360px; height: 2600px; background: linear-gradient(90deg, rgba(255,214,160,0), rgba(255,214,160,.10), rgba(255,214,160,0)); filter: blur(30px); }
#root .poeira { position: absolute; border-radius: 50%; background: ${COR.brilho}; }`;
}

export function navegador(id, url, video) {
  return `<div class="obj navegador" id="${id}"><div class="barra"><i></i><i></i><i></i><b>${url}</b></div><div class="tela">${video}</div><div class="reflexo"></div></div>`;
}

export function celular(id, video) {
  return `<div class="obj celular" id="${id}"><div class="tela">${video}<div class="ilha"></div></div><div class="reflexo"></div></div>`;
}

// um <video> por corte: início local da cena, duração e ponto de entrada na fonte
export function vid(id, arquivo, inicio, dur, entrada = 0, extra = '') {
  return `<video id="${id}" class="clip" src="assets/video/${arquivo}.mp4" muted playsinline data-start="${r2(inicio)}" data-duration="${r2(dur)}" data-media-start="${r2(entrada)}" data-track-index="0"${extra}></video>`;
}

export function palavras(texto, classe = '') {
  return texto.split(' ').map(p => `<span class="pal ${classe}">${p}</span>`).join(' ');
}

// poeira dourada flutuando, posições fixas por semente
export function poeira(prefixo, n, dur, s = 7) {
  const rnd = semente(s);
  let html = '';
  let js = '';
  for (let i = 0; i < n; i++) {
    const tam = 2 + rnd() * 5;
    const x = rnd() * W, y = rnd() * H;
    const op = 0.12 + rnd() * 0.35;
    html += `<div class="poeira" id="${prefixo}-p${i}" style="left:${r2(x)}px;top:${r2(y)}px;width:${r2(tam)}px;height:${r2(tam)}px;opacity:${r2(op)};box-shadow:0 0 ${r2(tam * 2)}px rgba(255,214,160,.6)"></div>`;
    js += `tl.fromTo("#${prefixo}-p${i}",{x:0,y:0},{x:${r2((rnd() - 0.5) * 120)},y:${r2(-60 - rnd() * 200)},duration:${r2(dur)},ease:"none"},0);\n`;
  }
  return { html, js };
}

export function cena(id, css, corpo, js, dur) {
  return `<template>
<style>
${cssBase(id)}
${css}
</style>
<div id="root" data-composition-id="${id}" data-width="${W}" data-height="${H}" data-duration="${r2(dur)}">
${corpo}
</div>
<script>
(function(){
const tl = gsap.timeline({ paused: true });
${js}
tl.set({}, {}, ${r2(dur)});
window.__timelines["${id}"] = tl;
})();
</script>
</template>
`;
}

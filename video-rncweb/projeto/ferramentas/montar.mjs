// monta as 5 versões a partir das falas medidas: cenas, legendas, raízes, mapa da trilha e cues da mixagem
import fs from 'node:fs';
import * as C from './cenas.mjs';
import * as T from './tiktok.mjs';
import { W, H, FPS, r2 } from './base.mjs';

const RAIZ = new URL('..', import.meta.url).pathname;
const falas = JSON.parse(fs.readFileSync(`${RAIZ}/assets/audio/voz/falas.json`, 'utf8'));
const BATIDA = 0.5;

const LEGENDA = {
  gancho_a: 'Sua empresa pode estar perdendo clientes, antes mesmo de receber uma mensagem.',
  gancho_b: 'Antes de te chamar no WhatsApp, o seu cliente faz uma coisa: ele pesquisa você.',
  gancho_c: 'Esse site foi feito para uma assistência técnica. E olha só o que ele faz.',
  problema: 'Hoje, quando alguém precisa de um produto ou serviço, a primeira coisa que faz é pesquisar na internet.',
  virada: 'E é aqui que entra a RNCWEB.',
  demo: 'Desenvolvemos sites profissionais e personalizados, que valorizam sua empresa, facilitam o atendimento e ajudam a transformar visitantes em clientes.',
  servicos: 'Sites institucionais, lojas virtuais, catálogos, agendamentos e pedidos direto no WhatsApp.',
  dif1: 'Seu negócio merece mais do que apenas uma página na internet.',
  dif2: 'Merece uma experiência que faça as pessoas escolherem você.',
  oferta: 'Sem mensalidade obrigatória, e com um mês de manutenção grátis.',
  cta: 'Quer descobrir como ficaria o site da sua empresa? Comente SITE, ou envie uma mensagem.',
  curta_meio: 'A RNCWEB cria sites profissionais, que transformam visitantes em clientes.',
  curta_cta: 'Comente SITE, e descubra como ficaria o seu.',
  s1_gancho: 'Três sinais de que o seu site está espantando clientes.',
  s1_um: 'Um: ele demora uma eternidade pra abrir.',
  s1_dois: 'Dois: no celular, fica tudo quebrado.',
  s1_tres: 'Três: o cliente não acha como falar com você.',
  s1_virada: 'Agora, olha como deveria ser.',
  r_gancho: 'Me diz o seu ramo, que eu te mostro como ficaria o seu site.',
  r_meio: 'Barbearia. Confeitaria. Clínica de estética. Pet shop. Academia.',
  r_fecho: 'Cada site feito do zero, com a cara do seu negócio.',
  r_cta: 'Comenta o seu ramo aqui embaixo, e eu te mostro como ficaria.',
  o_gancho: 'Olha como o seu cliente pede um orçamento em poucos segundos.',
  o_meio: 'Ele preenche, toca no botão, e o pedido chega pronto no seu WhatsApp.',
};

const sem = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

// casa as palavras exibidas com as faladas; o que não casar (RNCWEB = "erre ene cê uéb") é interpolado
function alinhar(chave) {
  const f = falas[chave];
  const exib = LEGENDA[chave].split(' ');
  const fal = f.palavras;
  const res = exib.map(() => null);
  let j = 0;
  exib.forEach((w, i) => {
    for (let k = j; k < Math.min(fal.length, j + 4); k++) {
      if (sem(fal[k].w) === sem(w)) { res[i] = { w, t0: fal[k].t0, t1: fal[k].t1 }; j = k + 1; return; }
    }
  });
  const inicio = fal.length ? fal[0].t0 : 0, fim = fal.length ? fal[fal.length - 1].t1 : f.dur;
  for (let i = 0; i < res.length; i++) {
    if (res[i]) continue;
    let a = i - 1; while (a >= 0 && !res[a]) a--;
    let b = i + 1; while (b < res.length && !res[b]) b++;
    const ta = a >= 0 ? res[a].t1 : inicio, tb = b < res.length ? res[b].t0 : fim;
    const n = b - a - 1, pos = i - a - 1, passo = (tb - ta) / n;
    res[i] = { w: exib[i], t0: ta + pos * passo, t1: ta + (pos + 1) * passo };
  }
  return res;
}

const ALINHADO = Object.fromEntries(Object.keys(LEGENDA).filter(k => falas[k]).map(k => [k, alinhar(k)]));
const tempoDe = (chave, palavra, n = 0) => {
  const lista = ALINHADO[chave].filter(p => sem(p.w) === sem(palavra));
  return lista[n]?.t0 ?? 0;
};

const TOMADAS_DEMO = [
  { tipo: 'nav', url: 'portflio-renan.vercel.app', video: 'portfolio_desk', entrada: 0.6, rotulo: '01 · Portfólio', titulo: 'Experiências', destaque: 'imersivas' },
  { tipo: 'nav', url: 'rncweb · assistência técnica', video: 'assist_desk_explode', entrada: 0.2, celular: 'assist_mob_hero', entradaCel: 0.6, ry0: 24, ry1: 8, rotulo: '02 · Assistência técnica', titulo: 'Animações', destaque: 'em 3D' },
  { tipo: 'tela', url: 'planetarioooo.vercel.app', video: 'planetario_desk', entrada: 0.4, rotulo: '03 · Planetário Temporal', titulo: 'Interação em', destaque: 'tempo real' },
  { tipo: 'trio', videos: [{ video: 'portfolio_mob', entrada: 1.6 }, { video: 'assist_mob_hero', entrada: 0.2 }, { video: 'planetario_mob', entrada: 0.3 }], rotulo: '04 · Versão mobile', titulo: 'Perfeito em', destaque: 'qualquer tela' },
];
const GALERIA = [
  { video: 'codelab_desk', entrada: 1 }, { video: 'biblioteca_desk', entrada: 0.5 }, { video: 'poesia_desk', entrada: 0.5 },
  { video: 'planetario_desk', entrada: 2.5 }, { video: 'portfolio_desk', entrada: 3 }, { video: 'assist_desk_servicos', entrada: 2.6 },
  { video: 'assist_desk_explode', entrada: 3.5 }, { video: 'codelab_desk', entrada: 3.4 }, { video: 'portfolio_desk', entrada: 0.3 },
];

// blocos: cena + falas que ela carrega; pre/pos em segundos
const VERSOES = {
  principal: [['ganchoA', ['gancho_a'], 0.1, 0.2], ['problema', ['problema'], 0.1, 0.45], ['virada', ['virada'], 0.3, 0.55], ['demo', ['demo'], 0.1, 0, { corte: 'facilitam' }], ['servicos', [], 0, 0.3], ['diferencial', ['dif1', 'dif2'], 0.15, 0.35], ['oferta', ['oferta'], 0.15, 0.3], ['cta', ['cta'], 0.15, 2.9]],
  abertura_b: null,
  abertura_c: null,
  trinta: [['ganchoA', ['gancho_a'], 0.1, 0.2], ['virada', ['virada'], 0.25, 0.45], ['demo', ['demo'], 0.1, 0, { corte: 'facilitam' }], ['servicos', [], 0, 0.3], ['oferta', ['oferta'], 0.15, 0.3], ['cta', ['cta'], 0.15, 2.3]],
  quinze: [['ganchoA', ['gancho_a'], 0.1, 0.15], ['virada', ['virada'], 0.15, 0.1], ['demo', [], 0, 2.5], ['cta', ['curta_cta'], 0.9, 1.7]],
};
VERSOES.abertura_b = [['ganchoB', ['gancho_b'], 0.05, 0.05], ...VERSOES.principal.slice(1)];
VERSOES.abertura_c = [['ganchoC', ['gancho_c'], 0.1, 0.2], ...VERSOES.principal.slice(1)];
VERSOES.tiktok_sinais = [
  ['tkSinaisGancho', ['s1_gancho'], 0.1, 0.35],
  ['tkSinal', ['s1_um'], 0.15, 0.8, { n: 1, titulo: 'Demora uma', marca: 'eternidade', visual: 'lento' }],
  ['tkSinal', ['s1_dois'], 0.15, 0.65, { n: 2, titulo: 'No celular, fica', marca: 'quebrado', visual: 'quebrado' }],
  ['tkSinal', ['s1_tres'], 0.15, 0.6, { n: 3, titulo: 'Ninguém acha', marca: 'seu contato', visual: 'contato' }],
  ['tkSolucao', ['s1_virada'], 0.1, 5.2],
  ['tkCta', ['curta_cta'], 1.3, 2.2],
];
VERSOES.tiktok_ramos = [
  ['tkRamosGancho', ['r_gancho'], 0.1, 0.5],
  ['tkRamos', ['r_meio'], 0.1, 0.5],
  ['tkGrade', ['r_fecho'], 0.15, 0.6],
  ['tkCta', ['r_cta'], 2.4, 2.2, { palavra: 'SEU RAMO', digitados: ['barbearia', 'pet shop', 'confeitaria'], comenteEm: 'Comenta' }],
];
VERSOES.tiktok_orcamento = [
  ['tkOrcGancho', ['o_gancho'], 0.1, 0.4],
  ['tkFluxo', ['o_meio'], 0.15, 1.0],
  ['tkOferta', ['oferta'], 0.15, 0.4],
  ['tkCta', ['cta'], 0.15, 2.3],
];

const MUSICA = { tkSinaisGancho: 'gancho', tkSinal: 'tensao', tkSolucao: 'groove', tkRamosGancho: 'gancho', tkRamos: 'groove', tkGrade: 'subida', tkOrcGancho: 'gancho', tkFluxo: 'groove', tkOferta: 'subida', tkCta: 'final', ganchoA: 'gancho', ganchoB: 'gancho', ganchoC: 'gancho', problema: 'tensao', virada: 'revelacao', demo: 'groove', servicos: 'groove', diferencial: 'respiro', oferta: 'subida', cta: 'final' };
const ARQ_CENA = {};

const viradaDe = (vo, ini, op) => op.viradaEm ? ini[vo[0]] + tempoDe(vo[0], ...op.viradaEm) : undefined;

function gerarCena(tipo, versao, dur, vo, ini, op = {}) {
  const chave = [tipo, dur, versao.startsWith('tiktok') ? versao + (op.n ?? '') : '', ...vo.map(k => `${k}:${ini[k]}`)].join('|');
  if (ARQ_CENA[chave]) return ARQ_CENA[chave];
  const id = `${tipo.toLowerCase()}_${versao}${op.n ?? ''}`;
  const rel = (chave, palavra, n) => ini[chave] + tempoDe(chave, palavra, n);
  const f0 = vo[0];
  const duracaoFala = f0 ? falas[f0].dur : dur;
  let html;
  switch (tipo) {
    case 'ganchoA': html = C.ganchoA({ id, dur, frase: duracaoFala }); break;
    case 'ganchoB': html = C.ganchoB({ id, dur, frase: duracaoFala }); break;
    case 'ganchoC': html = C.ganchoC({ id, dur, frase: duracaoFala, ...op, virada: viradaDe(vo, ini, op) ?? duracaoFala * 0.62 }); break;
    case 'tkSinaisGancho': html = T.tkSinaisGancho({ id, dur, espanta: rel(f0, 'espantando') }); break;
    case 'tkSinal': html = T.tkSinal({ id, dur, n: op.n, titulo: op.titulo, marca: op.marca, tipo: op.visual }); break;
    case 'tkSolucao': html = T.tkSolucao({ id, dur, deveria: rel(f0, 'deveria') }); break;
    case 'tkRamosGancho': html = T.tkRamosGancho({ id, dur, mostro: rel(f0, 'mostro') }); break;
    case 'tkRamos': html = T.tkRamos({ id, dur, tempos: ['Barbearia.', 'Confeitaria.', 'Clínica', 'Pet', 'Academia.'].map(w => rel(f0, w)) }); break;
    case 'tkGrade': html = T.tkGrade({ id, dur, seu: rel(f0, 'seu') }); break;
    case 'tkOrcGancho': html = T.tkOrcGancho({ id, dur, virada: rel(f0, 'em') }); break;
    case 'tkFluxo': html = T.tkFluxo({ id, dur, preenche: rel(f0, 'preenche,'), toca: rel(f0, 'toca'), chega: rel(f0, 'chega') }); break;
    case 'tkOferta': html = T.tkOferta({ id, dur, segunda: rel(f0, 'com') }); break;
    case 'tkCta': html = T.tkCta({ id, dur, comente: rel(f0, op.comenteEm ?? 'Comente'), fimFala: ini[f0] + duracaoFala, palavra: op.palavra, digitados: op.digitados }); break;
    case 'problema': html = C.problema({ id, dur, frase: duracaoFala }); break;
    case 'virada': html = C.virada({ id, dur, marca: op.marcaEm ? rel(f0, op.marcaEm) : rel('virada', 'RNCWEB.'), rotulo: op.rotulo }); break;
    case 'demo': html = C.demo({ id, dur, tomadas: op.tomadas ?? (dur < 5 ? TOMADAS_DEMO.filter((_, i) => i !== 2) : TOMADAS_DEMO) }); break;
    case 'servicos': html = C.servicos({ id, dur, itens: op.itens, palavrasTempo: op.marcas?.map(w => rel(f0, w)), bolha: op.bolhaEm ? rel(f0, op.bolhaEm) - 0.2 : op.bolha }); break;
    case 'diferencial': html = C.diferencial({ id, dur, troca: ini.dif2 - 0.15, galeria: GALERIA, foco: { url: 'biblioteca-six-mu.vercel.app', video: 'biblioteca_desk', entrada: 0.4 } }); break;
    case 'oferta': html = C.oferta({ id, dur, segunda: rel('oferta', 'com') }); break;
    case 'cta': html = C.cta({ id, dur, comente: rel(f0, 'Comente'), fimFala: ini[f0] + duracaoFala }); break;
  }
  fs.writeFileSync(`${RAIZ}/compositions/${id}.html`, html);
  ARQ_CENA[chave] = id;
  return id;
}

// sons nas ações visíveis; tempos espelham os das cenas em cenas.mjs
const ARQ = n => `assets/audio/sfx/${n}.mp3`;
function efeitos(tipo, t, dur, ini, vo, op = {}) {
  const e = [];
  const f0 = vo[0];
  const falaDur = f0 ? falas[f0].dur : dur;
  if (tipo === 'ganchoA') {
    const corte = falaDur * 0.5;
    e.push({ kind: 'blip', at: t + 0.3, gain: 0.25, note: 7 }, { kind: 'blip', at: t + 1.2, gain: 0.2, note: 7, variant: 1 });
    e.push({ kind: 'tear', at: t + corte + 0.05, gain: 0.35 }, { kind: 'thump', at: t + corte + 0.5, gain: 0.4 });
  }
  if (tipo === 'ganchoB') {
    for (let i = 0; i < 10; i++) e.push({ kind: 'key', at: t + 0.05 + i * 0.09, gain: 0.18, variant: i % 4, role: 'texture' });
    e.push({ kind: 'stamp', at: t + falaDur * 0.55, gain: 0.5 });
  }
  const tf = (k, w) => ini[k] + tempoDe(k, w);
  if (tipo === 'tkSinaisGancho') e.push({ kind: 'thump', at: t + 0.05, gain: 0.7 }, { kind: 'stamp', at: t + tf(f0, 'espantando'), gain: 0.5 }, { kind: 'reverse-swoosh', at: t + dur - 0.2, gain: 0.4, length: 0.4 });
  if (tipo === 'tkSinal') {
    e.push({ file: ARQ('whoosh-short'), at: t, gain: 0.28 }, { kind: 'stamp', at: t + 0.3, gain: 0.5 }, { file: ARQ('whoosh-short'), at: t + dur - 0.32, gain: 0.22 });
    if (op.visual === 'lento') { for (let i = 0; i < 8; i++) e.push({ kind: 'blip', at: t + 0.3 + i * (dur - 1) / 8, gain: 0.12, note: 0, role: 'texture' }); e.push({ kind: 'pop', at: t + dur - 0.55, gain: 0.45, note: -5 }); }
    if (op.visual === 'quebrado') e.push({ kind: 'tear', at: t + dur * 0.5, gain: 0.4 });
    if (op.visual === 'contato') e.push({ kind: 'pop', at: t + dur * 0.42, gain: 0.45, note: 7 });
  }
  if (tipo === 'tkSolucao') {
    const dv = tf(f0, 'deveria'), t1 = Math.min(2.2, dv + 0.9), t2 = dur * 0.48, t3 = dur * 0.74;
    e.push({ file: ARQ('whoosh-cinematic'), at: t + t1 - 0.6, gain: 0.35 }, { kind: 'pop', at: t + t1, gain: 0.4, note: 12 }, { file: ARQ('whoosh-short'), at: t + t2, gain: 0.3 }, { kind: 'pop', at: t + t2 + 0.2, gain: 0.4, note: 7 });
    e.push({ file: ARQ('notification'), at: t + t3 + 0.15, gain: 0.45 }, { kind: 'reverse-swoosh', at: t + dur - 0.2, gain: 0.4, length: 0.4 });
  }
  if (tipo === 'tkRamosGancho') {
    const parada = Math.min(dur - 0.6, tf(f0, 'mostro') + 0.6);
    for (let x = 0.35; x < parada; x += 0.11) e.push({ kind: 'key', at: t + x, gain: 0.14, variant: Math.round(x * 10) % 4, role: 'texture' });
    e.push({ kind: 'stamp', at: t + parada, gain: 0.55 });
  }
  if (tipo === 'tkRamos') ['Barbearia.', 'Confeitaria.', 'Clínica', 'Pet', 'Academia.'].forEach((w, i) => e.push({ file: ARQ('whoosh-short'), at: t + tf(f0, w) - 0.14, gain: 0.3 }, { kind: 'pop', at: t + tf(f0, w) + 0.05, gain: 0.35, note: [0, 2, 4, 7, 9][i] }));
  if (tipo === 'tkGrade') e.push({ file: ARQ('whoosh-cinematic'), at: t + 0.15, gain: 0.35 }, { kind: 'shimmer', at: t + tf(f0, 'seu'), gain: 0.35, note: 12, length: 1.2 });
  if (tipo === 'tkOrcGancho') { for (let x = 0.4; x < dur - 0.3; x += 0.5) e.push({ kind: 'blip', at: t + x, gain: 0.13, note: 12, role: 'texture' }); e.push({ kind: 'stamp', at: t + tf(f0, 'em'), gain: 0.5 }); }
  if (tipo === 'tkFluxo') {
    for (let i = 0; i < 10; i++) e.push({ kind: 'key', at: t + tf(f0, 'preenche,') + i * 0.11, gain: 0.16, variant: i % 4, role: 'texture' });
    e.push({ kind: 'pop', at: t + tf(f0, 'toca') + 0.15, gain: 0.5, note: 12 }, { file: ARQ('notification'), at: t + tf(f0, 'chega'), gain: 0.45 });
  }
  if (tipo === 'tkOferta') e.push({ kind: 'thump', at: t + 0.15, gain: 0.45 }, { kind: 'thump', at: t + tf('oferta', 'com') + 0.1, gain: 0.45, variant: 1 });
  if (tipo === 'tkCta') {
    const com = tf(f0, op.comenteEm ?? 'Comente');
    const n = (op.digitados ?? ['SITE']).length;
    const ini0 = Math.max(0.5, com - 0.4 - n * 0.75);
    for (let k = 0; k < n; k++) for (let i = 0; i < 4; i++) e.push({ kind: 'key', at: t + ini0 + k * 0.75 + i * 0.1, gain: 0.25, variant: i, role: 'texture' });
    e.push({ kind: 'stamp', at: t + com, gain: 0.7 });
    const fim = Math.min(dur - 2.2, ini[f0] + falaDur + 0.15);
    e.push({ kind: 'reverse-swoosh', at: t + fim - 0.1, gain: 0.4, length: 0.5 }, { kind: 'shimmer', at: t + fim + 0.3, gain: 0.4, note: 12, length: 1.6 });
  }
  if (tipo === 'ganchoC') e.push({ kind: 'stamp', at: t + (viradaDe(vo, ini, op) ?? falaDur * 0.62), gain: 0.5 }, { file: ARQ('whoosh-cinematic'), at: t + 0.4, gain: 0.35 });
  if (tipo === 'problema') {
    for (let i = 0; i < 14; i++) e.push({ kind: 'key', at: t + 0.4 + i * 0.07, gain: 0.16, variant: i % 4, role: 'texture' });
    e.push({ kind: 'flip', at: t + falaDur * 0.52 - 0.5, gain: 0.3 });
    e.push({ kind: 'pop', at: t + dur - 1.0, gain: 0.5, note: 12 });
    e.push({ kind: 'reverse-swoosh', at: t + dur, gain: 0.55, length: 0.9 });
  }
  if (tipo === 'virada') {
    const marca = op.marcaEm ? ini[f0] + tempoDe(f0, op.marcaEm) : ini.virada + tempoDe('virada', 'RNCWEB.');
    e.push({ kind: 'shimmer', at: t + marca + 0.25, gain: 0.4, note: 12, length: 1.4 });
  }
  if (tipo === 'demo') {
    const n = op.tomadas ? op.tomadas.length : dur < 5 ? 3 : 4;
    for (let k = 1; k < n; k++) e.push({ file: ARQ('whoosh-short'), at: t + k * dur / n, gain: 0.32 });
    e.push({ file: ARQ('whoosh-cinematic'), at: t + 0.15, gain: 0.3 });
  }
  if (tipo === 'servicos') {
    const tb = op.bolhaEm ? ini[f0] + tempoDe(f0, op.bolhaEm) - 0.2 : op.bolha ?? Math.max(1.4, dur * 0.38);
    e.push({ file: ARQ('whoosh-short'), at: t + 0.05, gain: 0.3 }, { file: ARQ('notification'), at: t + tb + 0.25, gain: 0.45 });
  }
  if (tipo === 'diferencial') e.push({ file: ARQ('whoosh-cinematic'), at: t + ini.dif2 - 0.15, gain: 0.45 }, { kind: 'shimmer', at: t + ini.dif2 + tempoDe('dif2', 'escolherem'), gain: 0.3, note: 7, length: 1.2 });
  if (tipo === 'oferta') e.push({ kind: 'thump', at: t + 0.35, gain: 0.45 }, { kind: 'thump', at: t + ini.oferta + tempoDe('oferta', 'com') + 0.3, gain: 0.45, variant: 1 });
  if (tipo === 'cta') {
    const comente = ini[f0] + tempoDe(f0, 'Comente');
    for (let i = 0; i < 4; i++) e.push({ kind: 'key', at: t + comente - 0.9 + i * 0.12, gain: 0.3, variant: i, role: 'texture' });
    e.push({ kind: 'blip', at: t + comente - 0.25, gain: 0.35, note: 12 }, { kind: 'stamp', at: t + comente + 0.18, gain: 0.7 });
    const fim = Math.min(dur - 2.4, ini[f0] + falaDur + 0.15);
    e.push({ kind: 'reverse-swoosh', at: t + fim + 0.3, gain: 0.4, length: 0.7 }, { kind: 'shimmer', at: t + fim + 0.5, gain: 0.4, note: 12, length: 1.6 });
  }
  return e;
}

const ALVO = process.argv.slice(2);
const relatorio = {};
for (const [nome, blocos] of Object.entries(VERSOES).filter(([n]) => !ALVO.length || ALVO.includes(n))) {
  let t = 0;
  const hosts = [], audios = [], mapa = [], legendasFalas = [], cues = [], sfx = [], mudo = [];
  let sobra = 0;
  for (const [tipo, vo, pre, pos, op = {}] of blocos) {
    const ini = {};
    let cursor = pre + sobra;
    vo.forEach((k, i) => { ini[k] = cursor; cursor += falas[k].dur + (i < vo.length - 1 ? 0.3 : 0); });
    let dur = Math.ceil((cursor + pos) / BATIDA - 1e-6) * BATIDA;
    sobra = 0;
    if (op.corte) {
      const k = vo[vo.length - 1];
      dur = Math.round((ini[k] + tempoDe(k, op.corte) - 0.05) / BATIDA) * BATIDA;
      sobra = cursor - dur;
    }
    const id = gerarCena(tipo, nome, dur, vo, ini, op);
    sfx.push(...efeitos(tipo, t, dur, ini, vo, op));
    if (tipo === 'cta' || tipo === 'tkCta') mudo.push([t + ini[vo[0]] + tempoDe(vo[0], op.comenteEm ?? 'Comente') - 0.05, t + dur + 1]);
    hosts.push(`<div id="${id}" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${r2(t)}" data-duration="${r2(dur)}" data-track-index="1" data-track-kind="graphics" data-width="${W}" data-height="${H}"></div>`);
    for (const k of vo) {
      cues.push({ id: k, file: `assets/audio/voz/${k}.wav`, at: r2(t + ini[k]) });
      legendasFalas.push({ palavras: ALINHADO[k].map(p => ({ w: p.w, t0: r2(t + ini[k] + p.t0), t1: r2(t + ini[k] + p.t1) })) });
    }
    mapa.push({ tipo: MUSICA[tipo], inicio: t, fim: t + dur, cena: id });
    t += dur;
  }
  const total = r2(t);
  const leg = `legendas_${nome}`;
  fs.writeFileSync(`${RAIZ}/compositions/${leg}.html`, (nome.startsWith('tiktok') ? T.tkLegendas : C.legendas)({ id: leg, dur: total, falas: legendasFalas, mudo }));
  hosts.push(`<div id="${leg}" data-composition-id="${leg}" data-composition-src="compositions/${leg}.html" data-start="0" data-duration="${total}" data-track-index="2" data-track-kind="captions" data-width="${W}" data-height="${H}"></div>`);
  const raiz = `<!doctype html>
<html lang="pt-BR" data-resolution="portrait">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=${W}, height=${H}" />
<script src="assets/vendor/gsap.min.js"></script>
<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: #0b0a09; }
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${total}" data-width="${W}" data-height="${H}" data-fps="${FPS}">
${hosts.join('\n')}
<audio id="trilha-mix" src="assets/audio/mix/${nome}.wav" data-start="0" data-duration="${total}" data-track-index="3" data-volume="1"></audio>
</div>
<script>
window.__timelines = window.__timelines || {};
window.__timelines["main"] = gsap.timeline({ paused: true });
</script>
</body>
</html>
`;
  fs.mkdirSync(`${RAIZ}/versions`, { recursive: true });
  fs.writeFileSync(`${RAIZ}/versions/${nome}.html`, raiz);
  fs.mkdirSync(`${RAIZ}/assets/audio/planos`, { recursive: true });
  fs.writeFileSync(`${RAIZ}/assets/audio/planos/${nome}-mapa.json`, JSON.stringify(mapa, null, 1));
  fs.writeFileSync(`${RAIZ}/assets/audio/planos/${nome}-vo.json`, JSON.stringify({ vo: cues, sfx: sfx.map(e => ({ ...e, at: r2(e.at) })) }, null, 1));
  relatorio[nome] = { total, cenas: mapa.map(m => `${m.cena}@${r2(m.inicio)}-${r2(m.fim)}`) };
}
if (!ALVO.length || ALVO.includes('principal')) fs.copyFileSync(`${RAIZ}/versions/principal.html`, `${RAIZ}/index.html`);
console.log(JSON.stringify(relatorio, null, 1));

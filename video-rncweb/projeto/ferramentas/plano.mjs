// RNCWEB · roteiro de captura: cada tomada vira um mp4 60 fps em bruto/
import fs from 'node:fs';

const LOCAL = 'http://127.0.0.1:8765/';
const DESK = { w: 1440, h: 900, dpr: 1 };
const MOB = { w: 390, h: 844, dpr: 2, movel: true };

const digitar = (seletor, texto, inicio, porSeg = 14) =>
  [...texto].map((_, i) => ({
    t: inicio + i / porSeg,
    js: `(()=>{const e=document.querySelector('${seletor}');e.focus();e.value=${JSON.stringify(texto.slice(0, i + 1))};e.dispatchEvent(new Event('input',{bubbles:true}))})()`,
  }));

const tomadas = [
  { nome: 'assist_desk_explode', url: LOCAL, ...DESK, duracao: 6, aquecer: 2, rolagem: [[0, 0], [5.6, 2300]] },
  { nome: 'assist_desk_servicos', url: LOCAL, ...DESK, duracao: 5, aquecer: 2, rolagem: [[0, 2700], [4.6, 4650]] },
  { nome: 'assist_mob_hero', url: LOCAL, ...MOB, duracao: 5, aquecer: 2, rolagem: [[0, 0], [0.8, 0], [4.8, 1650]] },
  {
    nome: 'assist_mob_form', url: LOCAL, ...MOB, duracao: 6, aquecer: 2, rolagem: [[0, 9180], [6, 9330]],
    antes: `document.querySelectorAll('.revelar,[data-revelar]').forEach(e=>e.classList.add('visivel','revelado'))`,
    acoes: [
      ...digitar('input[name=nome]', 'Marina Alves', 0.4),
      ...digitar('input[name=whatsapp]', '(11) 90000-0000', 1.5, 18),
      { t: 2.6, js: `(()=>{const s=document.querySelector('select[name=modelo]');s.value='iPhone';s.dispatchEvent(new Event('change',{bubbles:true}))})()` },
      ...digitar('textarea[name=problema]', 'Tela trincada, preciso de orçamento.', 3.0, 16),
    ],
  },
  { nome: 'portfolio_desk', url: 'https://portflio-renan.vercel.app/', ...DESK, duracao: 6, aquecer: 2.5, rolagem: [[0, 0], [1, 0], [6, 560]], mouse: [[0, 500, 420], [6, 900, 380]] },
  { nome: 'portfolio_mob', url: 'https://portflio-renan.vercel.app/', ...MOB, duracao: 6, aquecer: 2.5, rolagem: [[0, 0], [1.2, 0], [5.8, 1500]] },
  { nome: 'planetario_desk', url: 'https://planetarioooo.vercel.app/', ...DESK, duracao: 5, aquecer: 3, mouse: [[0, 560, 520], [0.4, 560, 520], [4.6, 960, 400]], arrastar: [0.4, 4.6] },
  { nome: 'biblioteca_desk', url: 'https://biblioteca-six-mu.vercel.app/', ...DESK, duracao: 5, aquecer: 2.5, mouse: [[0, 500, 300], [5, 1000, 600]] },
  { nome: 'codelab_desk', url: 'https://code-lab-omega.vercel.app/', ...DESK, duracao: 5, aquecer: 2.5, rolagem: [[0, 0], [1, 0], [5, 190]], mouse: [[0, 900, 300], [5, 1100, 520]] },
  { nome: 'poesia_desk', url: 'https://poesias-emeric.vercel.app/', ...DESK, duracao: 4, aquecer: 3, mouse: [[0, 600, 450], [4, 840, 450]] },
  { nome: 'planetario_mob', url: 'https://planetarioooo.vercel.app/', ...MOB, duracao: 4, aquecer: 3 },
];

fs.writeFileSync(process.argv[2] || 'plano.json', JSON.stringify({ pasta: 'bruto', fps: 60, tomadas }, null, 1));
console.log(tomadas.length, 'tomadas');

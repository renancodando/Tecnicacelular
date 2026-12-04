# Projeto editável — Reels RNCWEB

Feito em [HyperFrames](https://hyperframes.dev): o vídeo é HTML + GSAP, renderizado frame a frame pelo Chrome.

## Estrutura

```
ferramentas/
  base.mjs     paleta, fontes, navegador/celular 3D, poeira
  cenas.mjs    cada cena (gancho A/B/C, problema, virada, demo, serviços, diferencial, oferta, CTA, legendas)
  montar.mjs   versões, tempos, legendas sincronizadas, efeitos → gera compositions/ e versions/
  trilha.py    trilha original procedural (Ré menor, 120 BPM)
  audio.py     trilha + voz + efeitos → mix masterizado
assets/
  video/       capturas 60 fps dos sites reais
  audio/voz/   narração tratada + falas.json (timestamp de cada palavra)
  audio/sfx/   efeitos (créditos no CREDITOS-PIXABAY.md)
  audio/mix/   mix final de cada versão
versions/      raiz de cada versão (principal, abertura_b, abertura_c, trinta, quinze)
capa/          capa do Reels (capa.html → capa.png)
```

## Editar e renderizar

```bash
node ferramentas/montar.mjs          # regenera cenas e versões depois de mexer em cenas.mjs/montar.mjs
cp versions/principal.html index.html
npx hyperframes preview              # pré-visualização no navegador
npx hyperframes check                # lint + layout + contraste
npx hyperframes render --fps 60 -q delivery -o saida.mp4
```

- **Textos na tela:** em `ferramentas/cenas.mjs`.
- **Ordem e tempo das cenas:** em `VERSOES`, dentro de `ferramentas/montar.mjs`.
- **Mudou algum tempo?** Rode `python3 ferramentas/audio.py principal` para refazer a trilha e o mix. Ele precisa de numpy, scipy, pyloudnorm e da skill sound-design (`mix.py`).

# RNCWEB · Assistência Técnica Especializada

Site estático, sem build e sem imagens: tudo que aparece (iPhone, peças, placas, ondas, núcleo, pedestais, cards e fundos) é desenhado em código com WebGL, Canvas 2D, SVG e CSS. Abra `index.html` ou publique a pasta inteira em qualquer hospedagem.

```
index.html        textos, seções, contatos e marcadores onde cada cena 3D aparece
css/estilo.css    cores (tema), fontes, layout, fundos em gradiente e animações
js/motor.js       núcleo WebGL: geometria, materiais, iluminação de estúdio e projeção por área
js/iphone.js      iPhone 13 Pro Max em escala real (mm), todas as peças e cenas (palco, final, núcleo, cards, pedestais)
js/ondas.js       ondas de partículas 3D (fitas torcidas) do chão e da tela do celular
js/principal.js   rolagem sincronizada, interação, carrossel, formulário e WhatsApp
fontes/           Noto Serif Display e Outfit (locais)
```

## Trocar cores (tema)

Tudo fica no bloco `:root` do topo do `css/estilo.css`. O JavaScript lê essas variáveis ao carregar, então basta trocar em um lugar só.

| Variável                                   | O que muda                                                  |
| ------------------------------------------ | ----------------------------------------------------------- |
| `--onda-ouro`, `--onda-brilho`             | Ondas do lado escuro (cor base e crista brilhante)          |
| `--onda-clara`, `--onda-clara-brilho`      | Ondas do lado creme (cor base e reflexo)                    |
| `--tela-fundo`                             | Fundo da tela do iPhone                                     |
| `--iphone-metal`, `--iphone-traseira`      | Moldura de aço e vidro traseiro do iPhone                   |
| `--iphone-luz`                             | Brilho das trilhas da placa, chip, bordas de vidro e ícones |
| `--iphone-bateria`, `--iphone-placa`       | Cor da bateria e da placa-mãe                               |
| `--creme…`, `--escuro…`, `--ouro…`         | Fundos, textos, botões e linhas do site                     |
| `--fonte-serifa`, `--fonte-sans`           | Fontes                                                      |

## Trocar conteúdo

| Quero trocar…                         | Onde                                                          |
| ------------------------------------- | ------------------------------------------------------------- |
| Número do WhatsApp e mensagem inicial | `js/principal.js` → `CONFIG.whatsapp` e `CONFIG.saudacao`     |
| Tempo do carrossel de avaliações      | `js/principal.js` → `CONFIG.autoplayAvaliacoes` (ms)          |
| Textos, telefone, e-mail, endereço    | `index.html` (procure o texto atual, ex.: `Rua Exemplo`)      |
| Trilho lateral (01–04)                | `index.html` → blocos `trilho-fase`                           |
| Redes sociais                         | `index.html` → bloco `Redes sociais` (troque os `href="#"`)   |
| Avaliações                            | `index.html` → cada `<article class="depoimento">`; para foto, coloque um `<img>` em `.depoimento-foto` |
| Números (`Xx`)                        | `index.html` → troque pelo valor real (ex.: `+5.000`, `24 h`)  |

## Como o visual funciona

- **Um único canvas:** fica fixo atrás do conteúdo. Cada cena 3D é desenhada dentro da área de um marcador do HTML (`data-celular`, `data-nucleo`, `data-cartao`, `data-pedestal`, `data-ondas`). Mover ou redimensionar o marcador no CSS move a cena junto.
- **iPhone 13 Pro Max:** medidas reais (160,8 × 78,1 × 7,65 mm, cantos de 11,6 mm, notch, botões, gaveta do chip). Tela, vidros, bateria, placa-mãe com SoC e trilhas, módulo de câmeras com LiDAR, MagSafe e carcaça são malhas próprias com texturas pintadas em Canvas.
- **Rolagem sincronizada:** nas duas primeiras seções o palco fica preso enquanto a rolagem leva o aparelho de "apresentação" para "desmontagem" e depois remonta tudo. As poses ficam em `EXPLOSAO` no topo do `js/iphone.js`. Na última seção a tela desce, encaixa e acende.
- **Ondas:** milhares de pontos formam fitas torcidas que se movem no tempo e ondulam onde o mouse ou o dedo passa. A mesma onda vira o papel de parede da tela do iPhone e o holograma do núcleo. Formas e posições ficam em `ondas.CONFIG` (`js/ondas.js`).
- **Celular e tablet:** layout empilhado próprio, com as mesmas cenas 3D enquadradas para a tela menor.

## Desempenho

- Sem nenhuma imagem para baixar: só HTML, CSS, JS e duas fontes.
- Aparelhos fracos (até 3 GB de RAM ou até 4 núcleos) entram no modo leve: resolução 1x, texturas menores, menos pontos nas ondas e 30 fps.
- Se ainda assim ficar lento, o site reduz sozinho a resolução, depois a densidade das ondas e por fim a taxa de quadros.
- Cenas fora da tela não são desenhadas; com a aba oculta tudo para.
- Sem WebGL, o site continua completo, com fundos e textos em CSS.
- Quem usa "reduzir movimento" no sistema recebe as cenas paradas.

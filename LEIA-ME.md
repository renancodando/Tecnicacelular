# RNCWEB · Assistência Técnica Especializada

Site estático, sem build: abra `index.html` ou publique a pasta inteira em qualquer hospedagem.

```
index.html          textos, seções, contatos e links
css/estilo.css      cores, fontes, layout e animações
js/principal.js     celular em camadas, ondas animadas, rolagem e WhatsApp
imagens/            fundos das seções, peças do celular, cards e ondas (WebP)
fontes/             fontes locais (Noto Serif Display e Outfit)
```

## Trocas rápidas

| Quero trocar…                          | Onde                                                                 |
| -------------------------------------- | -------------------------------------------------------------------- |
| Número do WhatsApp e mensagem inicial  | `js/principal.js` → `CONFIG.whatsapp` e `CONFIG.saudacao`            |
| Tempo do carrossel de avaliações       | `js/principal.js` → `CONFIG.autoplayAvaliacoes` (milissegundos)      |
| Cor das ondas do chão                  | `css/estilo.css` → `--onda-cor` e mude `--onda-tingir` de `0` para `1` |
| Brilho que passa na tela do celular    | `css/estilo.css` → `--tela-onda` (R,G,B)                             |
| Luz do núcleo e dos pedestais          | `css/estilo.css` → `--brilho-pecas` (R,G,B)                          |
| Creme, escuro e dourado do site        | `css/estilo.css` → `--creme`, `--escuro`, `--ouro` e variações       |
| Fontes                                 | `css/estilo.css` → `--fonte-serifa` e `--fonte-sans`                 |
| Textos, telefone, e-mail, endereço     | `index.html` (procure pelo texto atual, ex.: `Rua Exemplo`)          |
| Trilho lateral (01–04)                 | `index.html` → bloco `trilho-fase` (uma lista por etapa)             |
| Redes sociais                          | `index.html` → bloco `Redes sociais` (troque os `href="#"`)          |

Todas as cores ficam no topo do `css/estilo.css`, no bloco `:root`. O JavaScript lê de lá a cor das ondas, então basta trocar em um lugar só. Com `--onda-tingir: 0` as ondas ficam exatamente como na arte original.

## Como o visual funciona

- **Desktop (a partir de 1100 px):** cada seção usa a arte original como fundo (`imagens/fundo-N.webp`), sem textos. Os textos, botões e cards ficam por cima em HTML, nas mesmas posições da arte, e escalam juntos com a tela. Telas mais largas ou mais altas ganham laterais espelhadas para não sobrar faixa vazia.
- **Celular explodido:** as duas primeiras seções ficam presas enquanto a rolagem desmonta e remonta o aparelho peça por peça (`peca-*.webp`). Na última seção a tela desce e encaixa no corpo (`celular-corpo.webp` + `celular-tela.webp`). Posições e escalas ficam em `PECAS` e `FINAL` no topo do `js/principal.js`.
- **Ondas do chão:** WebGL deforma a própria faixa de ondas da arte, com brilho, partículas e ondulação onde o mouse ou o dedo passa. A área animada de cada seção está em `ONDAS`.
- **Celular e tablet:** layout empilhado próprio, com as mesmas peças, cards e ondas (`ondas-movel.webp`).

## Avaliações e números

- Cada avaliação é um `<article class="depoimento">` em `index.html`. Troque o nome, a profissão e o texto; para usar foto, coloque um `<img>` dentro de `.depoimento-foto`.
- Os números estão como `Xx`. Troque pelo valor real quando tiver (ex.: `+5.000`, `24 h`, `98,7%`).

## Desempenho

- Total de imagens abaixo de 1 MB; cada fundo só baixa quando a seção se aproxima da tela.
- Aparelhos fracos (até 3 GB de RAM ou até 4 núcleos) entram no modo leve automaticamente: resolução 1x, 30 fps e menos efeitos.
- Se o aparelho continuar lento, o site reduz sozinho a resolução e a taxa de quadros das ondas, e desliga a animação se for preciso.
- Quem usa "reduzir movimento" no sistema recebe a versão sem animações.
- Animações fora da tela ficam pausadas.

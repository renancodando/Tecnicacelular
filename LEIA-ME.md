# RNCWEB · Assistência Técnica Especializada

Site estático, sem build: abra `index.html` ou publique a pasta inteira em qualquer hospedagem.

```
index.html          textos, seções, contatos e links
css/estilo.css      cores, fontes e layout
js/principal.js     WhatsApp, celular 3D, ondas e interações
fontes/             fontes locais (Noto Serif Display e Outfit)
```

## Trocas rápidas

| Quero trocar…                         | Onde                                                              |
| ------------------------------------- | ----------------------------------------------------------------- |
| Número do WhatsApp e mensagem inicial | `js/principal.js` → `CONFIG.whatsapp` e `CONFIG.saudacao`         |
| Tempo do carrossel de avaliações      | `js/principal.js` → `CONFIG.autoplayAvaliacoes` (milissegundos)   |
| Cor das ondas do chão                 | `css/estilo.css` → `--onda-ouro`, `--onda-brilho`, `--onda-creme` |
| Cor da onda na tela do celular        | `css/estilo.css` → `--tela-onda`                                  |
| Brilho das peças                      | `css/estilo.css` → `--brilho-pecas`                               |
| Creme, escuro e dourado do site       | `css/estilo.css` → `--creme`, `--escuro`, `--ouro` e variações    |
| Fontes                                | `css/estilo.css` → `--fonte-serifa` e `--fonte-sans`              |
| Textos, telefone, e-mail, endereço    | `index.html` (procure pelo texto atual, ex.: `Rua Exemplo`)       |
| Redes sociais                         | `index.html` → bloco `Redes sociais` (troque os `href="#"`)       |

As cores ficam todas no topo do `css/estilo.css`, no bloco `:root`. O JavaScript lê as cores das ondas de lá, então basta trocar em um lugar só.

## Avaliações e números

- Cada avaliação é um `<article class="depoimento">` em `index.html`. Troque o nome, a profissão e o texto; para usar foto, coloque um `<img>` dentro de `.depoimento-foto`.
- Os números estão como `Xx`. Troque pelo valor real quando tiver (ex.: `+5.000`, `24 h`, `98,7%`).

## Desempenho

- Aparelhos fracos (até 3 GB de RAM ou até 4 núcleos) entram no modo leve automaticamente: menos partículas, 30 fps e resolução 1x.
- Se o aparelho continuar lento, o site reduz sozinho os detalhes e a taxa de quadros das ondas.
- Quem usa "reduzir movimento" no sistema recebe a versão sem animações.
- Animações fora da tela ficam pausadas.

---
name: "Portfólio de João Maia"
description: "Uma biblioteca gravada em papel dá acesso à galeria de projetos. O blog, o currículo e o contato preservam o nanquim sobre preto."
colors:
  page: "#f9f1e4"
  type: "#2c1c13"
  subtle: "#604d3c"
  line: "#7c572f50"
  foil: "#875620"
  ruby: "#892028"
  cloth: "#84212a"
  page-night: "#201c1a"
  type-night: "#fff1d7"
  subtle-night: "#d3bfa6"
  line-night: "#e8be7f55"
  foil-night: "#deb678"
  ruby-night: "#ffc28c"
  cloth-night: "#972c33"
  cloth-hover: "#67141b"
  action-text: "#fff6e6"
  canvas: "#271a12"
  canvas-title: "#fff6e3"
  canvas-focus: "#fff1b8"
  ink: "#090909"
  ink-raised: "#171614"
  ivory: "#faf2e7"
  wash: "#c2b6a7"
  vermilion: "#ef674a"
  seal-ink: "#a23823"
  contact-muted-light: "#5d6057"
  contact-error: "#b42318"
typography:
  display:
    fontFamily: "Baskervville, Georgia, serif"
    fontSize: "clamp(4rem, min(8.5vw, 11.4svh), 6rem)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-.04em"
  role:
    fontFamily: "Baskervville, Georgia, serif"
    fontSize: "clamp(1.14rem, 1.76vw, 1.68rem)"
    fontWeight: 500
    lineHeight: 1.35
  headline:
    fontFamily: "Baskervville, Georgia, serif"
    fontSize: "clamp(2.75rem, 5vw, 4.7rem)"
    fontWeight: 500
    lineHeight: 1.13
    letterSpacing: "-.03em"
  gallery-heading:
    fontFamily: "Baskervville, Georgia, serif"
    fontSize: "clamp(2.45rem, min(4.45vw, 7.25svh), 5.5rem)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-.038em"
  work-title:
    fontFamily: "Baskervville, Georgia, serif"
    fontSize: "clamp(1.5rem, calc(var(--width) * .091), 3rem)"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-.03em"
  case-title:
    fontFamily: "Baskervville, Georgia, serif"
    fontSize: "clamp(2.15rem, 4.4vw, 4.35rem)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-.035em"
  body:
    fontFamily: "Montserrat, sans-serif"
    fontSize: "clamp(1rem, 1.15vw, 1.125rem)"
    lineHeight: 1.75
  gallery-nav:
    fontFamily: "Montserrat, sans-serif"
    fontSize: "clamp(.89rem, 1.04vw, 1.08rem)"
    fontWeight: 500
  projects:
    fontFamily: "Montserrat, sans-serif"
    fontSize: ".94rem"
    fontWeight: 600
  title:
    fontFamily: "Comfortaa, sans-serif"
    fontSize: "clamp(2.3rem, 6vw, 6rem)"
    fontWeight: 470
    lineHeight: 1.08
    letterSpacing: "-.04em"
  ink-footer:
    fontFamily: "DM Serif Display, Georgia, serif"
    fontSize: "clamp(2rem, 3.6vw, 4.2rem)"
    fontWeight: 400
    lineHeight: 1.12
    letterSpacing: "-.035em"
  label:
    fontFamily: "Montserrat, sans-serif"
    fontSize: ".75rem"
    letterSpacing: ".09em"
  nav:
    fontFamily: "Montserrat, sans-serif"
    fontSize: "clamp(.9rem, 1.21vw, 1.375rem)"
    fontWeight: 500
rounded:
  canvas: "16px"
  action: ".5rem"
  rail: "3rem"
  dialog: ".7rem"
  gallery-contact: ".4rem"
  contact: "2em"
  pill: "999px"
  circle: "50%"
spacing:
  gallery-gutter: "clamp(1.25rem, 4.2vw, 4.5rem)"
  gallery-nav-gutter: "clamp(1rem, 4vw, 6rem)"
  home-gutter: "clamp(1.3rem, 5vw, 5rem)"
  section-gap: "clamp(4.5rem, 10svh, 8rem)"
  dialog-inset: "clamp(1.1rem, 3vw, 2.4rem)"
  nav-gap: "clamp(1rem, 3.6vw, 5rem)"
components:
  projects:
    backgroundColor: "{colors.cloth}"
    textColor: "{colors.action-text}"
    typography: "{typography.projects}"
    rounded: "{rounded.action}"
    padding: ".8rem 1.55rem"
  projects-night:
    backgroundColor: "{colors.cloth-night}"
    textColor: "{colors.action-text}"
  projects-hover:
    backgroundColor: "{colors.cloth-hover}"
    textColor: "{colors.action-text}"
  gallery-lamp:
    textColor: "{colors.type}"
    rounded: "{rounded.circle}"
    size: "44px"
  gallery-contact:
    textColor: "{colors.type}"
    typography: "{typography.gallery-nav}"
    rounded: "{rounded.gallery-contact}"
    padding: ".33em 1em"
  project-card:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.canvas-title}"
    rounded: "{rounded.canvas}"
    typography: "{typography.work-title}"
    height: "clamp(22rem, min(57svh, 35.7vw), 42rem)"
    width: "calc(var(--height) * .747)"
  gallery-index:
    backgroundColor: "{colors.page}"
    textColor: "{colors.type}"
    rounded: "{rounded.rail}"
    height: "3.6rem"
    padding: "0 1.35rem"
  gallery-dialog:
    backgroundColor: "{colors.page}"
    textColor: "{colors.type}"
    rounded: "{rounded.dialog}"
    width: "min(92vw, 50rem)"
    padding: "{spacing.dialog-inset}"
  nav-link:
    textColor: "{colors.ivory}"
    typography: "{typography.nav}"
    padding: ".7rem 0"
  nav-contact:
    typography: "{typography.nav}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.contact}"
    padding: ".33em 1em"
  nav-contact-hover:
    textColor: "{colors.ink}"
    backgroundColor: "{colors.ivory}"
  archive-chip:
    textColor: "{colors.ink}"
    backgroundColor: "{colors.ivory}"
    rounded: "{rounded.pill}"
    typography: "{typography.label}"
    padding: ".55rem .8rem"
  contact-input:
    textColor: "{colors.ink}"
    height: "3.55rem"
    padding: ".85rem .25rem .95rem 2rem"
  contact-submit:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.pill}"
    padding: ".65rem .7rem .65rem 1.45rem"
---

# Design System: Portfólio de João Maia

## Overview

**Da biblioteca à galeria**

Uma gravura de biblioteca ocupa a abertura da página inicial. Ao rolar, o visitante atravessa o arco da gravura e chega à sala de arte. A peça central apresenta um projeto. O estudo de caso mostra a interface e conta como a equipe desenvolveu o produto.

A página inicial, a página de projetos e os estudos de caso compartilham o papel texturizado e a iluminação escolhida pelo visitante. O blog, o currículo e o contato preservam o nanquim sobre preto. A marca Maia e a navegação ligam as duas partes do portfólio em português e inglês.

- Nome, especialidades e acesso aos projetos juntos na primeira tela.
- Luz de janela sobre pergaminho durante o dia e focos quentes sobre bronze à noite.
- Uma obra de frente, com até duas peças em perspectiva de cada lado.
- Letras em marfim e pinceladas de cerdas secas nas páginas em nanquim.

## Colors

### Primary

Na galeria, `page` e `type` combinam pergaminho e sépia durante o dia. À noite, `page-night` e `type-night` combinam bronze escuro e creme. O sufixo `-night` identifica o valor que a mesma variável CSS recebe no tema escuro.

No blog, no currículo e no contato, o preto nanquim (`ink`) recebe texto em marfim (`ivory`). O formulário de contato e a leitura clara dos artigos invertem esse par.

### Secondary

- **Vinho e pêssego.** A cor `ruby` marca o foco, a página atual e os losangos entre as especialidades. À noite, `ruby-night` clareia esses sinais. O fundo das ações principais continua em vinho (`cloth` e `cloth-night`) com letras claras (`action-text`).
- **Bronze e dourado.** A cor `foil` contorna as ilustrações e a capa do estudo de caso. A versão noturna usa `foil-night`.
- **Vermelhão.** Nas páginas em nanquim, `vermilion` acompanha o progresso da leitura e sinaliza a disponibilidade para projetos. O formulário usa `seal-ink` no foco e `contact-error` nos erros.

### Neutral

Na galeria, `subtle` colore os textos de apoio e `line` separa as seções. A biografia mistura 60% da cor de apoio com 40% da cor de texto. No nanquim, `ink-raised` distingue painéis do fundo e `wash` identifica informações secundárias. Os rótulos sobre o papel do formulário usam `contact-muted-light`.

## Typography

- **Baskervville.** O nome João Maia usa peso 600. Os títulos da galeria, das obras e dos estudos de caso usam peso 500. As especialidades e as introduções das seções usam itálico. Georgia é a alternativa.
- **Montserrat.** Acompanha os parágrafos, os controles e a navegação. Na base escura da obra, o título vem primeiro. Um filete separa o título da legenda curta em dourado. O contador usa algarismos tabulares.
- **Comfortaa e DM Serif Display.** A Comfortaa dá forma aos títulos dos artigos e da página de contato e aos links do menu móvel em nanquim. A DM Serif Display assina a frase do rodapé nessas páginas.

## Layout

A abertura e a sala ocupam pelo menos uma tela cada (`100svh`). A gravura tem proporção de 2 para 1. A sala distribui o título, as obras e os controles em três faixas. A altura da obra central acompanha a largura e a altura útil da janela. Até 980 px de largura, as peças laterais se aproximam do centro. Até 655 px, a obra central ocupa no máximo 74% da largura e os controles ficam mais compactos. Até 580 px, só a obra central exibe a legenda.

Na página inicial, as seções após a galeria têm até 50rem de largura e usam o espaçamento vertical de `section-gap`. A introdução ocupa até 52ch e a biografia até 62ch. Até 720 px, a última especialidade ganha uma linha própria e a grade de tecnologias passa para quatro colunas. Até 470 px, cabem três.

O estudo de caso ocupa até 92rem. A capa e o resumo ficam lado a lado e se empilham até 56rem de largura. O blog e o contato usam uma grade de 12 colunas com até 1.600 px e compartilham as margens de `gallery-gutter` com o rodapé. Até 800 px, os dados de contato ficam acima do formulário. Até 560 px, os campos ficam em uma coluna.

## Elevation & Depth

A textura de `papel.webp` se mistura à cor da página. O fundo da sala alterna entre `dia.webp` e `noite.webp`. Cada quadro projeta uma sombra no piso e recebe duas sombras na moldura (`0 20px 42px #1c0e0469, 0 4px 8px #12060142`). De cada lado, os quadros giram 31° e 42° em direção ao centro e perdem um pouco de luz. Ao passar o ponteiro, a obra recupera o brilho.

No nanquim, a pintura de fundo se mistura ao preto. A navegação sobrepõe o conteúdo e as camadas de tinta deixam os cliques passar.

## Shapes

As obras têm cantos de 16 px e filetes internos. Na página inicial, as ilustrações verticais têm proporção de 4 para 5 e contorno dourado de 1 px a 5 px da imagem. O retrato é oval. As ações em vinho têm raio de 0,5rem. Setas e índice ficam em controles alongados, com extremidades redondas.

No nanquim, a silhueta de `public/nanquim/pincel.webp` sublinha a navegação. O contorno arredondado distingue o link de contato e o botão de envio. Uma linha delimita a base de cada campo.

## Components

### Navegação e iluminação

A barra fixa mantém a marca à esquerda. Até 900 px, o menu abre em tela cheia. Na galeria, o botão de 44 × 44 px exibe a lua para mudar para a noite e o sol para voltar ao dia. A primeira visita começa no tema claro. O navegador guarda a escolha em `maia-gallery`. O tema acompanha o cabeçalho, a sala, os diálogos, os estudos de caso e o rodapé.

Nas páginas em nanquim, a barra se reduz a 4,2rem após 36 px de rolagem. A pincelada destaca a página atual, o foco e o link sob o ponteiro. O link “Contato” inverte preto e marfim ao passar o ponteiro.

### Entrada e ações

“Ver projetos” leva à página de projetos. “Entrar na galeria” leva à sala na própria página inicial. Ao rolar, o arco da gravura se aproxima, a sala aparece e as obras entram em cena. Abaixo de 600 px de altura ou com movimento reduzido, o visitante segue diretamente de uma seção à outra.

As ações principais em vinho escurecem ao passar o ponteiro. A seta sobe 2 px na diagonal. Na galeria, o foco padrão tem contorno de 2 px e afastamento de 4 px. Na obra central, o contorno claro de 3 px fica dentro da moldura.

### Obras, índice e ampliação

A sala começa pelo projeto em destaque, quando disponível. Selecionar uma peça lateral a traz para o centro. As setas na tela e no teclado, o arraste horizontal, o gesto lateral no trackpad e o índice percorrem a coleção. A rolagem vertical continua livre. O contador anuncia a posição e o título. Com uma única obra, as setas e o contador saem de cena.

A obra central abre o estudo de caso. “Ampliar obra” abre um diálogo com a imagem inteira. Quando existe uma captura separada, “Ver interface” e “Ver obra” alternam as imagens. O índice reúne miniatura, número e título e destaca o projeto atual. Ao abrir um estudo, a galeria guarda a seleção na sessão para restaurá-la na volta.

Uma coleção vazia exibe o aviso de preparação da próxima exposição. Se a consulta falhar, o visitante pode tentar novamente.

### Estudo de caso

A capa mostra a interface inteira em uma moldura de 16 por 9. O resumo acompanha os links disponíveis para a demonstração e o repositório. Cada seção começa pelo título. O texto apresenta desafio, decisões e resultado. As abas de diagramas, arquivos e imagens aparecem conforme o material de cada projeto.

### Contato e efeitos de nanquim

O foco colore a linha e o ícone do campo. Se houver erro, a mensagem aparece logo abaixo. O botão de envio tem seta em círculo claro e contorno de foco de 4 px em vermelho escuro. Durante o envio, o texto muda, o botão fica desativado e a opacidade cai para 70%.

O ponteiro alterna entre os três traços de `public/nanquim/tracos.png`. Um toque deposita uma marca curta. Arrastar com o botão pressionado engrossa a pincelada. O rastro se interrompe nos campos editáveis e desaparece 670 ms após o último movimento. Três faixas de tinta acompanham a entrada nas páginas em nanquim.

## Do's and Don'ts

### Do:

- **Do** — Mantenha o acesso aos projetos e o foco do teclado visíveis nas duas iluminações.
- **Do** — Preserve a posição da obra ao voltar do estudo de caso.
- **Do** — Use as três marcas de tracos.png para preservar a textura e a direção das cerdas nas páginas em nanquim.

### Don't:

- **Don't** — Evite recortar capturas de interface na ampliação e no estudo de caso.
- **Don't** — Evite sobrepor o rastro de tinta às obras ou aos campos editáveis.
- **Don't** — Evite animar a entrada na sala, a troca de quadros e as pinceladas com movimento reduzido.

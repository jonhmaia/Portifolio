---
name: "Portfólio de João Maia"
description: "Uma paisagem em nanquim sobre preto acompanha a descida do rio durante a leitura."
colors:
  ink: "#090909"
  ink-raised: "#171614"
  ivory: "#faf2e7"
  wash: "#c2b6a7"
  vermilion: "#ef674a"
  seal-ink: "#a23823"
  bio: "#d0c9bf"
  contact-muted-light: "#5d6057"
  contact-error: "#b42318"
typography:
  display:
    fontFamily: "Comfortaa, sans-serif"
    fontSize: "min(10.5vw, 17.5svh)"
    fontWeight: 540
    lineHeight: 1.04
    letterSpacing: "-.032em"
  role:
    fontFamily: "Montserrat, sans-serif"
    fontSize: "clamp(1.125rem, min(2.65vw, 4.5svh), 3rem)"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-.035em"
  headline:
    fontFamily: "DM Serif Display, Georgia, serif"
    fontSize: "clamp(2rem, 3.65vw, 3.55rem)"
    fontWeight: 400
    lineHeight: 1.13
    letterSpacing: "-.035em"
  title:
    fontFamily: "Comfortaa, sans-serif"
    fontSize: "clamp(1.55rem, 2.5vw, 2.2rem)"
    fontWeight: 480
    lineHeight: 1.12
    letterSpacing: "-.04em"
  body:
    fontFamily: "Montserrat, Arial, sans-serif"
    fontSize: "clamp(1rem, 1.2vw, 1.15rem)"
    lineHeight: 1.75
  label:
    fontFamily: "Montserrat, sans-serif"
    fontSize: ".75rem"
    letterSpacing: ".09em"
  nav:
    fontFamily: "Montserrat, sans-serif"
    fontSize: "clamp(.9rem, 1.21vw, 1.375rem)"
    fontWeight: 500
  projects:
    fontFamily: "Montserrat, Arial, sans-serif"
    fontSize: "clamp(1rem, min(2.46vw, 4.1svh), 2.9rem)"
    fontWeight: 700
    letterSpacing: "-.035em"
rounded:
  contact: "2em"
  pill: "999px"
  circle: "50%"
  card: ".85rem"
spacing:
  gallery-gutter: "clamp(1.25rem, 4.2vw, 4.5rem)"
  section-gap: "28svh"
  card-body: "clamp(1.1rem, 2vw, 1.8rem)"
  nav-gap: "clamp(1rem, 3.6vw, 5rem)"
components:
  projects:
    textColor: "{colors.ink}"
    typography: "{typography.projects}"
    width: "13.1em"
  projects-hover:
    backgroundColor: "{colors.seal-ink}"
    textColor: "{colors.ivory}"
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
  social-link:
    textColor: "{colors.ivory}"
    rounded: "{rounded.circle}"
    size: "44px"
  archive-chip:
    textColor: "{colors.ink}"
    backgroundColor: "{colors.ivory}"
    rounded: "{rounded.pill}"
    typography: "{typography.label}"
    padding: ".55rem .8rem"
  project-card:
    backgroundColor: "{colors.ink-raised}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.card}"
    width: "min(36.5rem, 82vw)"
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

**Nanquim sobre preto**

A lua ilumina uma árvore na serra. O espaço livre no céu recebe o nome João Maia, a especialidade e o acesso aos projetos. Abaixo, o rio surge entre as montanhas.

A câmera parte da árvore iluminada pela lua e acompanha o rio em tela cheia. Entre as competências e as tecnologias, o texto sai da tela para a passagem por baixo da ponte de madeira. Ao sair, a câmera faz a curva e se aproxima da varanda iluminada. Os links do rodapé aparecem sobre os reflexos na água.

- Preto predominante, letras em marfim e pequenos sinais em vermelho.
- Margens contínuas, reflexos discretos e pinceladas de cerdas secas.
- Nome, especialidade e acesso aos projetos juntos na primeira tela.

## Colors

O contraste entre o preto e o marfim organiza a leitura. O vermelho muda de tom conforme a superfície que o recebe.

### Primary

- **Marfim** (`ivory`) dá cor aos títulos, aos links e ao contorno de foco. Também forma o papel claro do formulário e dos artigos no modo de leitura claro.
- **Preto nanquim** (`ink`) cobre o fundo da página e dá cor ao texto sobre as áreas de marfim.

### Secondary

- **Vermelhão** (`vermilion`) marca o progresso da rolagem e a disponibilidade para projetos sobre o fundo escuro.
- **Vermelho escuro** (`seal-ink`) preenche a pincelada de projetos sob o texto claro e indica foco no formulário. O erro de preenchimento tem cor própria (`contact-error`) e uma mensagem junto ao campo.

### Neutral

- **Preto quente** (`ink-raised`) destaca os projetos na galeria.
- **Aguada** (`wash`) identifica a localização, as tecnologias e os dados de apoio. Os parágrafos da biografia usam um tom mais claro (`bio`). Sobre o papel do formulário, os rótulos usam o cinza escuro de `contact-muted-light`.

## Typography

A **Comfortaa** traz as curvas da marca para o nome João Maia. Os títulos de seção usam **DM Serif Display**. A **Montserrat** acompanha a especialidade, os parágrafos e os comandos.

- **Assinatura e especialidade.** O tamanho do nome acompanha a largura e a altura útil da tela. A especialidade pode quebrar em linhas equilibradas.
- **Títulos.** Sobre mim, O que faço, Minha stack e Vamos conversar? usam a escala `headline`. Os títulos das competências conservam o peso e a entrelinha da biografia, com tamanho entre 1,65 e 2,8 rem. A escala `title` cabe nos cartões de projeto.
- **Texto e rótulos.** Limite a biografia a 66 caracteres por linha (`66ch`) e separe os parágrafos por `1.2em`. Use caixa alta nos campos e contadores curtos. Na navegação e em “Ver projetos”, preserve a capitalização natural.

## Layout

Na abertura, o nome, a especialidade e o link de projetos ficam no eixo central. A árvore ocupa a esquerda e enquadra a lua. Em telas verticais, os galhos passam acima do nome. A localização e “Sobre mim” ficam no centro da base.

A página inicial limita o conteúdo a 1.580 px. As seções têm até 44rem de largura e ficam no centro, com uma aguada escura atrás do texto e as duas margens visíveis. A biografia usa até 62ch por linha. A paisagem preenche toda a janela. A distância entre os blocos é proporcional à altura da tela. O arquivo de projetos, o blog e o contato compartilham as margens de `gallery-gutter`.

- Até 1.040 px, o retrato quadrado fica acima da biografia.
- Até 780 px, os textos ocupam a largura disponível. A câmera mantém a casa no centro, acima do contato.
- Até 900 px, o menu ocupa a tela inteira quando aberto.
- Até 800 px, os dados de contato ficam acima do formulário. Até 560 px, os campos ficam em uma coluna.

## Elevation & Depth

A galeria se separa do fundo pela mudança de tom e pelo contorno de 1 px. Na abertura, a sombra do texto (`0 1px 6px #090909, 0 0 24px #090909`) preserva a leitura sobre os respingos. No celular, a marca e o menu recebem `drop-shadow(0 1px 4px black)`. A pintura de fundo fica atrás do conteúdo. As camadas do ponteiro e da troca de página deixam os cliques passar.

## Shapes

A silhueta de `public/nanquim/pincel.webp` recorta o link de projetos, sublinha a navegação e forma as quatro passadas sobre o retrato. Na seção Sobre mim, cada link social combina um ícone com o nome do destino. O contorno arredondado distingue o link de contato e o botão de envio. O formulário conserva apenas uma linha sob cada campo.

## Components

### Abertura

Ao abrir a página inicial, uma gota marfim cai sobre o preto e se espalha em manchas com bordas de papel. O impacto revela o rio, a lua e as margens. O nome, a especialidade e o acesso aos projetos aparecem em pinceladas sucessivas. A navegação entra por último. A abertura aceita interrupção por clique, toque, tecla ou rolagem. Quem chega por uma âncora, volta pelo histórico ou usa movimento reduzido vê o conteúdo diretamente.

A paisagem da abertura é a primeira vista do rio. A lua, a árvore e a ponte pertencem à mesma cena. A névoa atravessa o vale, os reflexos ondulam na água e as aves batem as asas entre os voos planados. O nome aparece em uma linha, seguido das especialidades, de uma frase sobre a entrega de apps do zero à produção e do acesso a “Ver projetos”. Em telas estreitas, Forward Deployed Engineer ocupa a segunda linha.

### Descida do rio

A cena em Three.js usa `vale.webp` para o horizonte, `matas.webp` para a vegetação e `pouso.webp` para a casa. A ponte, o relevo e os reflexos seguem a posição da câmera. A rolagem nativa controla o avanço e a volta. O percurso ajusta a travessia à altura das seções em cada idioma.

Na barra superior, o botão de pausa congela os reflexos, a névoa e o voo das aves. A rolagem continua conduzindo a câmera. A casa aparece acima do contato e das colunas do rodapé.

Em aparelhos sem WebGL 2 ou com movimento reduzido, sete vistas da cena substituem a câmera em movimento. A preferência por movimento reduzido também encurta o espaço entre seções.

### Projetos

A pincelada clara serve de fundo ao texto preto e à seta diagonal. O link tem altura mínima de `3.12em`. Com movimento habilitado, o foco ou a passagem do ponteiro espalha a tinta escura sobre a pincelada e troca o texto para marfim. A seta sobe na diagonal para a direita.

Na galeria, cada projeto reúne capa em 16:10, título, resumo, tecnologias e acesso ao estudo de caso. O corpo usa o espaçamento de `card-body`. Quando a capa falta, aparece a inicial do título. O foco contorna o cartão em marfim, com 2 px de espessura e 4 px de afastamento. Em telas de toque, os atalhos da capa já ficam visíveis. A cápsula de contagem ou filtro informa o estado da lista.

### Navegação e contato

A barra fixa se reduz a `4.2rem` após 36 px de rolagem. O traço sob o link marca a página atual e também aparece ao passar o ponteiro ou usar o teclado. Os controles de abrir e fechar o menu medem 44 × 44 px. O link “Contato” e os ícones sociais invertem preto e marfim ao passar o ponteiro.

No painel de contato, o foco colore a linha e o ícone do campo. Se houver erro, a mensagem aparece logo abaixo. O botão de envio tem seta em círculo claro e contorno de foco de 4 px em vermelho escuro. Durante o envio, o texto muda, o botão fica desativado e a opacidade cai para 70%.

### Ponteiro e movimento

O ponteiro alterna entre os três traços brancos de `public/nanquim/tracos.png`. A ponta carregada acompanha a direção do gesto. Um clique ou toque deposita uma marca curta. Arrastar com o botão pressionado engrossa e alonga a pincelada. O rastro desaparece 670 ms após o último movimento. Nos campos editáveis e em “Ver projetos”, o ponteiro interrompe o traço. Ao sair, começa outra pincelada.

Na rolagem, quatro passadas em sentidos alternados revelam o retrato, o pincel, o computador e a carta, uma vez por imagem. Cada seção tem um título centralizado e uma apresentação curta. Uma pincelada vermelha separa a introdução do conteúdo. A biografia, as competências e as tecnologias ficam sempre visíveis. A grade divide as habilidades em áreas de atuação e mantém as cores de cada marca, com ícones de 44 a 52 px acima dos nomes. A ação de contato tem um sublinhado vermelho. O contato leva diretamente ao formulário e a carta fica menor para deixar a casa à vista. Ao entrar em uma página interna, três faixas de tinta atravessam a tela em 670 ms. Com `prefers-reduced-motion: reduce`, a paisagem e o retrato aparecem prontos e a página dispensa o rastro e a transição entre rotas.

## Do's and Don'ts

### Do:

- **Do** — Mantenha o nome em uma linha e deixe a especialidade se ajustar ao espaço disponível.
- **Do** — Use as três marcas de tracos.png para preservar a textura e a direção das cerdas.
- **Do** — Mantenha o acesso aos projetos e o foco do teclado visíveis com movimento reduzido.

### Don't:

- **Don't** — Evite peixes, linhas sobre as montanhas e mudanças bruscas entre margens.
- **Don't** — Evite sobrepor o rastro à edição de texto ou à pintura do link de projetos.
- **Don't** — Evite cobrir a casa com a navegação do rodapé.

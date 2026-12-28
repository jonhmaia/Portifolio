---
name: "Portfólio de João Maia"
description: "A página inicial acompanha um rio em nanquim. Na galeria, a rolagem conduz o visitante entre quadros nas duas paredes de um corredor."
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
  bio: "color-mix(in srgb, var(--wash), var(--ivory) 30%)"
  canvas: "#251706"
  plaque-text: "#29190e"
  rail-text: "#fff6e6"
  rail-caption: "#ffe4bd"
  rail-control: "#210f0657"
  rail-focus: "#fff7d6"
  visit: "#fff2d9"
  visit-text: "#291807"
  visit-hover: "#ffdda0"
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
    fontFamily: "Comfortaa, sans-serif"
    fontSize: "min(10.5vw, 17.5svh)"
    fontWeight: 540
    lineHeight: 1.04
    letterSpacing: "-.032em"
  role:
    fontFamily: "Montserrat, sans-serif"
    fontSize: "clamp(1rem, min(2.16vw, 3.65svh), 2.5rem)"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-.03em"
  headline:
    fontFamily: "DM Serif Display, Georgia, serif"
    fontSize: "clamp(2.75rem, 4.7vw, 4.5rem)"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "-.035em"
  gallery-heading:
    fontFamily: "Baskervville, Georgia, serif"
    fontSize: "clamp(2.25rem, min(5.3vw, 8svh), 5.7rem)"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-.04em"
  work-title:
    fontFamily: "Baskervville, Georgia, serif"
    fontSize: "clamp(1.85rem, min(3.95vw, 5.8svh), 4.7rem)"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-.04em"
  plaque:
    fontFamily: "Baskervville, Georgia, serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.2
  rail-control:
    fontFamily: "Montserrat, sans-serif"
    fontSize: ".91rem"
    fontWeight: 550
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
    fontFamily: "Montserrat, Arial, sans-serif"
    fontSize: "clamp(1rem, min(2.46vw, 4.1svh), 2.9rem)"
    fontWeight: 700
    letterSpacing: "-.035em"
  gallery-action:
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
  action: ".5rem"
  rail: "4rem"
  dialog: ".7rem"
  gallery-contact: ".4rem"
  contact: "2em"
  pill: "999px"
  circle: "50%"
spacing:
  gallery-gutter: "clamp(1.25rem, 4.2vw, 4.5rem)"
  gallery-nav-gutter: "clamp(1rem, 4vw, 6rem)"
  section-gap: "28svh"
  section-gap-reduced: "7rem"
  gallery-step: "clamp(19rem, 61svh, 36rem)"
  rail-gutter: "clamp(1rem, 4vw, 5rem)"
  dialog-inset: "clamp(1.1rem, 3vw, 2.4rem)"
  nav-gap: "clamp(1rem, 3.6vw, 5rem)"
components:
  projects:
    textColor: "{colors.ink}"
    typography: "{typography.projects}"
    width: "13.1em"
  projects-hover:
    backgroundColor: "{colors.seal-ink}"
    textColor: "{colors.ivory}"
  gallery-action:
    backgroundColor: "{colors.cloth}"
    textColor: "{colors.rail-text}"
    typography: "{typography.gallery-action}"
    rounded: "{rounded.action}"
    padding: ".8rem 1.55rem"
  gallery-action-night:
    backgroundColor: "{colors.cloth-night}"
    textColor: "{colors.rail-text}"
  gallery-action-hover:
    backgroundColor: "{colors.cloth-hover}"
    textColor: "{colors.rail-text}"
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
    width: "46%"
    height: "59%"
    padding: "21px"
  gallery-plaque:
    textColor: "{colors.plaque-text}"
    typography: "{typography.plaque}"
    padding: "3px 14px"
  gallery-arrow:
    backgroundColor: "{colors.rail-control}"
    textColor: "{colors.rail-text}"
    rounded: "{rounded.rail}"
    width: "44px"
  gallery-index:
    backgroundColor: "{colors.rail-control}"
    textColor: "{colors.rail-text}"
    typography: "{typography.rail-control}"
    rounded: "{rounded.rail}"
    padding: "0 1.2rem"
  gallery-visit:
    backgroundColor: "{colors.visit}"
    textColor: "{colors.visit-text}"
    typography: "{typography.rail-control}"
    rounded: "{rounded.rail}"
    padding: "0 1.2rem"
  gallery-visit-hover:
    backgroundColor: "{colors.visit-hover}"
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

**O rio em nanquim e a galeria de projetos**

A lua ilumina uma árvore na serra. O espaço livre no céu recebe o nome João Maia, a especialidade e o acesso aos projetos. Abaixo, o rio surge entre as montanhas.

A câmera parte da árvore iluminada pela lua e acompanha o rio em tela cheia. Entre as competências e as tecnologias, o texto sai da tela para a passagem por baixo da ponte de madeira. Ao sair, a câmera faz a curva e se aproxima da varanda iluminada. Os links do rodapé aparecem sobre os reflexos na água.

“Ver projetos” abre o corredor da galeria em outra página. Os quadros ficam nas paredes, aos pares. Ao rolar, o visitante avança pelo corredor e a câmera se volta para cada obra. A escolha entre dia e noite vale para a galeria e os estudos de caso. A página inicial, o blog, o currículo e o contato mantêm o nanquim sobre preto.

- Nome, especialidades e acesso aos projetos juntos na primeira tela.
- Margens contínuas, reflexos discretos e pinceladas de cerdas secas na descida do rio.
- Quadros em molduras douradas com placas de identificação nas duas paredes do corredor.
- Luz natural sobre o piso de madeira durante o dia e focos quentes nas obras à noite.

## Colors

### Primary

- **Marfim** (`ivory`) dá cor aos títulos, aos links e ao contorno de foco. Também forma o papel claro do formulário e dos artigos no modo de leitura claro.
- **Preto nanquim** (`ink`) cobre o fundo da página e dá cor ao texto sobre as áreas de marfim.

Na galeria, `page` e `type` combinam pergaminho e sépia durante o dia. À noite, `page-night` e `type-night` combinam bronze escuro e creme. O sufixo `-night` identifica o valor que a mesma variável CSS recebe no tema escuro.

### Secondary

- **Vermelhão** (`vermilion`) marca o progresso da rolagem e a disponibilidade para projetos sobre o fundo escuro.
- **Vermelho escuro** (`seal-ink`) preenche a pincelada de projetos sob o texto claro e indica foco no formulário. O erro de preenchimento tem cor própria (`contact-error`) e uma mensagem junto ao campo.
- **Vinho e pêssego.** Na galeria e nos estudos de caso, `ruby` marca a página atual e o foco sobre o papel. À noite, `ruby-night` clareia esses sinais. O botão do diálogo de ampliação usa vinho (`cloth` e `cloth-night`).
- **Bronze e dourado.** O contorno da capa no estudo de caso e a barra de rolagem usam `foil` de dia e `foil-night` à noite.

### Neutral

O preto quente (`ink-raised`) destaca painéis no blog. A aguada (`wash`) identifica a localização, as tecnologias e os dados de apoio. A biografia mistura 70% de aguada e 30% de marfim. Sobre o papel do formulário, os rótulos usam `contact-muted-light`.

Na base do corredor, o texto creme (`rail-text`) e a legenda dourada (`rail-caption`) ficam sobre o piso escurecido. O botão “Ver projeto” usa fundo claro (`visit`) e letras escuras (`visit-text`) nas duas iluminações. Nos diálogos, `subtle` colore os textos de apoio e `line` separa os itens do índice.

## Typography

- **Comfortaa.** O nome João Maia acompanha a largura e a altura útil da tela. A mesma família dá forma aos títulos dos artigos e da página de contato.
- **DM Serif Display.** Os títulos das seções da página inicial e a frase do rodapé em nanquim usam peso 400.
- **Baskervville.** A entrada do corredor, o nome da obra em destaque e os títulos do estudo de caso usam peso 500. As placas sob os quadros usam peso 600. Georgia é a alternativa para as duas famílias serifadas.
- **Montserrat.** Acompanha as especialidades, os parágrafos e os controles. A biografia tem até 62ch por linha e 1,35em entre parágrafos. O contador da galeria usa algarismos tabulares.

## Layout

Na abertura, o nome, a especialidade e o link de projetos ficam no eixo central. A árvore ocupa a esquerda e enquadra a lua. Em telas verticais, os galhos passam acima do nome. A localização e “Sobre mim” ficam no centro da base.

A página inicial limita o conteúdo a 1.580 px. As seções têm até 44rem de largura e ficam no centro, com uma aguada escura atrás do texto e as duas margens visíveis. A biografia usa até 62ch por linha. A paisagem preenche toda a janela. A distância entre os blocos é proporcional à altura da tela. Até 780 px de largura, as seções ocupam todo o espaço disponível. A grade de tecnologias passa para quatro colunas até 720 px e para três até 470 px.

A galeria ocupa `/projetos` e `/en/projects`. O corredor permanece à vista durante o percurso e ocupa a altura da janela (`100dvh`). Cada destaque acrescenta um trecho de rolagem de tamanho `gallery-step`. Depois do último quadro, a seção “Todos os projetos” reúne o acervo ativo em três colunas, ou duas até 680 px de largura. A grade mantém as molduras douradas e exibe o nome de cada projeto na parede.

As setas e o contador ficam à esquerda, as informações da obra no centro e o índice à direita. Até 835 px de largura e com pelo menos 501 px de altura, as informações ficam acima dos controles. Até 500 px de altura, a legenda sai de cena e o título fica menor.

O estudo de caso ocupa até 92rem. A capa e o resumo ficam lado a lado e se empilham até 56rem de largura. O blog e o contato usam uma grade de 12 colunas com até 1.600 px e compartilham as margens de `gallery-gutter` com o rodapé. Até 800 px, os dados de contato ficam acima do formulário. Até 560 px, os campos ficam em uma coluna.

## Elevation & Depth

Na abertura, a sombra do texto (`0 1px 6px #090909, 0 0 24px #090909`) preserva a leitura sobre os respingos. No celular, a marca e o menu recebem `drop-shadow(0 1px 4px black)`. A pintura de fundo fica atrás do conteúdo. As camadas do ponteiro e da troca de página deixam os cliques passar.

A perspectiva do corredor vem da posição das paredes, do piso e do teto no espaço 3D. O estuque de `parede.webp`, a madeira de `parquet.webp` e o relevo de `teto.webp` acompanham esses planos. Ao fundo, `dia.webp` e `noite.webp` completam a vista. A moldura dourada de `moldura.webp` mantém a mesma proporção no corredor e na grade. A luz vem de cima e à esquerda. A placa projeta uma sombra curta (`1px 2px 3px #190a0366`). As áreas de clique acompanham a perspectiva das obras.

## Shapes

A silhueta de `public/nanquim/pincel.webp` recorta o link de projetos, sublinha a navegação e forma as quatro passadas sobre o retrato. Na seção Sobre mim, cada link social combina um ícone com o nome do destino. O contorno arredondado distingue o link de contato e o botão de envio. O formulário conserva apenas uma linha sob cada campo.

Os quadros retangulares ocupam 46% da largura e 59% da altura de cada painel de parede. A placa com o nome do projeto fica centralizada 13 px abaixo da moldura. Os controles de seta e ampliação medem 44 × 44 px. “Ver projeto” e “Índice” têm a mesma altura mínima e extremidades redondas.

## Components

### Abertura

Ao abrir a página inicial, uma gota marfim cai sobre o preto e se espalha em manchas com bordas de papel. O impacto revela o rio, a lua e as margens. O nome, a especialidade e o acesso aos projetos aparecem em pinceladas sucessivas. A navegação entra por último. A abertura aceita interrupção por clique, toque, tecla ou rolagem. Quem chega por uma âncora, volta pelo histórico ou usa movimento reduzido vê o conteúdo diretamente.

A paisagem da abertura é a primeira vista do rio. A lua, a árvore e a ponte pertencem à mesma cena. A névoa atravessa o vale, os reflexos ondulam na água e as aves batem as asas entre os voos planados. O nome aparece em uma linha, seguido das especialidades, de uma frase sobre a entrega de apps do zero à produção e do acesso a “Ver projetos”. Em telas estreitas, Forward Deployed Engineer ocupa a segunda linha.

### Descida do rio

A cena em Three.js usa `vale.webp` para o horizonte, `matas.webp` para a vegetação e `pouso.webp` para a casa. A ponte, o relevo e os reflexos seguem a posição da câmera. A rolagem nativa controla o avanço e a volta. O percurso ajusta a travessia à altura das seções em cada idioma.

Na barra superior, o botão de pausa congela os reflexos, a névoa e o voo das aves. A rolagem continua conduzindo a câmera. A casa aparece acima do contato e das colunas do rodapé.

Em aparelhos sem WebGL 2 ou com movimento reduzido, sete vistas da cena substituem a câmera em movimento. A preferência por movimento reduzido também encurta o espaço entre seções.

### Acesso aos projetos

A pincelada clara serve de fundo ao texto preto e à seta diagonal. O link tem altura mínima de `3.12em`. Com movimento habilitado, o foco ou a passagem do ponteiro espalha a tinta escura sobre a pincelada e troca o texto para marfim. A seta sobe na diagonal para a direita.

### Corredor de projetos

A entrada mostra a extensão do corredor, o título “Galeria de projetos”, o total de obras e o convite “Role para explorar”. O corredor recebe os seis primeiros destaques ativos na ordem de exibição. Se nenhum projeto estiver em destaque, a página abre diretamente na grade. Cada trecho do corredor apresenta uma obra à esquerda e outra à direita. A rolagem vertical conduz a câmera para a frente ou para trás. A câmera vira em direção à parede e termina a aproximação de frente para a obra. Ao inverter o sentido da rolagem, ela preserva o movimento até desacelerar e voltar. Com movimento reduzido, a vista muda diretamente entre posições.

As setas na tela e no teclado, o gesto lateral no trackpad e o arraste horizontal também permitem avançar ou voltar. Na entrada, a seta anterior fica desativada. No último destaque, a seta seguinte dá lugar ao atalho para a grade. O contador e o título anunciam a nova posição. O foco dos controles sobre o piso tem contorno claro de 2 px e afastamento de 4 px.

Selecionar um quadro leva a câmera até ele. A base da tela passa a mostrar o nome, a legenda e as ações do projeto. O quadro selecionado e “Ver projeto” abrem o estudo de caso. A galeria guarda a seleção na sessão e retoma a visita no mesmo quadro ao voltar.

### Passagem pelo rio e vista da coleção

Ao seguir um link de Início para Projetos, a câmera se inclina em direção ao reflexo da lua ou do sol em 580 ms. As duas cenas compartilham as ondulações e o grão do papel. Na vista Rio, a câmera volta ao horizonte em 760 ms e a proa do barco entra pela base da tela. Na vista Grade, o reflexo se dissolve em 380 ms. Um clique, toque, tecla ou rolagem pula a passagem. Acesso direto, paisagem pausada, movimento reduzido e navegadores sem WebGL abrem a galeria diretamente.

Depois do último destaque, a câmera recua. A parede permanece fixa durante o recuo. A última obra mantém a posição e o tamanho na passagem para a grade enquanto os outros quadros surgem atrás das colunas. A volta refaz o movimento. Com movimento reduzido, o navegador abre a galeria diretamente e a grade segue o fluxo normal da página.

Aponte para uma obra ou use o teclado para ler a descrição sobre papel. A etiqueta fica paralela à tela e fecha com Esc. Em uma tela sensível ao toque, o botão de informação abre a mesma descrição. A imagem continua disponível para selecionar ou abrir o projeto.

### Índice e ampliação

O índice reúne miniatura, número e título dos destaques e inclui um atalho para a grade de todos os projetos. Escolher uma linha leva à obra correspondente. “Ampliar obra” abre um diálogo com a imagem inteira. Quando existe uma captura separada, “Ver interface” e “Ver obra” alternam as imagens. O diálogo usa a textura de papel e o botão em vinho.

Uma coleção vazia exibe o aviso de preparação da próxima exposição. Se a consulta falhar, o visitante pode tentar novamente.

### Estudo de caso

A capa mostra a interface inteira em uma moldura de 16 por 9. O resumo acompanha os links disponíveis para a demonstração e o repositório. Cada seção começa pelo título. O texto apresenta desafio, decisões e resultado. As abas de diagramas, arquivos e imagens aparecem conforme o material de cada projeto.

### Navegação e iluminação

Até 900 px, o menu abre em tela cheia. Na página inicial, na galeria, nos estudos de caso e no laboratório, o botão de 44 × 44 px exibe a lua para mudar para a noite e o sol para voltar ao dia. O tema inicial é escuro. O navegador guarda a escolha em `maia-gallery`.

Na galeria, o teto e as paredes passam por trás do cabeçalho transparente até a grade final. Uma luz suave no topo acompanha o tema e mantém os links legíveis. A linha de progresso fica na borda superior da tela. O papel texturizado permanece no menu aberto, nos diálogos, nos estudos de caso e no rodapé.

Nas páginas em nanquim, a barra fixa se reduz a 4,2rem após 36 px de rolagem. A pincelada destaca a página atual, o foco e o link sob o ponteiro. O link “Contato” inverte preto e marfim ao passar o ponteiro.

### Laboratório

Em `/laboratorio` e `/en/lab`, a tela começa com o fundo liso do tema escolhido. Uma chama cai pelo centro em 1,12 s e acende a lenha na base da tela. As faíscas sobem e a luz da fogueira revela a clareira e as cartas, do centro para as laterais. Em cada carta, o reflexo oscila com o fogo e se concentra na borda mais próxima da lenha.

O céu e as serras vêm da pintura do vale da página inicial. A lua fica à esquerda, entre as nuvens. Faixas de névoa separam as encostas em sombra e as árvores aparecem como pequenas silhuetas nas cristas. O modo claro inverte os tons da paisagem sobre o papel marfim.

No primeiro plano, o chão, as pedras e a lenha ficam em contorno. A luz aquece os traços próximos à fogueira. Duas linhas em laranja e âmbar acompanham o movimento das chamas.

As oito cartas mantêm o papel claro de bordas irregulares e as ilustrações em tinta preta. A skill “Code Review” aparece de frente, em destaque. O sol vermelho ganha cor na carta central. As cartas laterais se inclinam e perdem tamanho e luminosidade à medida que se afastam do centro.

O título em Comfortaa acompanha a abertura do portfólio. Uma pincelada na cor dos traços marca o filtro ativo e vira sublinhado no celular. Na base de cada carta, a categoria em JetBrains Mono e o nome em Montserrat seguem a tipografia dos projetos. Ao abrir a ficha, a ilustração aparece em tinta preta sobre papel claro, com as serras ao fundo. A ação de download usa a pincelada de “Ver projetos”.

As setas na tela e no teclado movem o carrossel. No celular, basta deslizar o dedo para os lados. Cabem até cinco cartas, ou três em telas de até 1.140 px de largura. Até 760 px, as vizinhas ficam menores e mais escuras. Em telas com proporção de até 4:5, a clareira vertical mantém a fogueira alinhada à lenha.

A lupa do cabeçalho abre a busca no lugar do título. Os filtros separam os exemplos locais por tipo. Além das skills, há ferramentas, produtos e modelos de IA. Abrir uma carta pausa a fogueira e mostra a ficha com a indicação “Demonstração”. Os trechos em JetBrains Mono podem ser copiados. Nas skills, “Baixar exemplo” salva o arquivo `SKILL.md`. Ao fechar a ficha, o foco volta à carta.

O visitante pode pular a queda com um clique, toque, tecla ou rolagem. Os controles no canto inferior direito permitem rever a entrada e pausar ou retomar o fogo. Com movimento reduzido, a cena aparece pronta, com a fogueira estática e sem os controles de animação.

### Contato

No painel de contato, o foco colore a linha e o ícone do campo. Se houver erro, a mensagem aparece logo abaixo. O botão de envio tem seta em círculo claro e contorno de foco de 4 px em vermelho escuro. Durante o envio, o texto muda, o botão fica desativado e a opacidade cai para 70%.

### Ponteiro e movimento em nanquim

O ponteiro alterna entre os três traços brancos de `public/nanquim/tracos.png`. A ponta carregada acompanha a direção do gesto. Um clique ou toque deposita uma marca curta. Arrastar com o botão pressionado engrossa e alonga a pincelada. O rastro desaparece 670 ms após o último movimento. Nos campos editáveis e em “Ver projetos”, o ponteiro interrompe o traço. Ao sair, começa outra pincelada.

Na rolagem, quatro passadas em sentidos alternados revelam o retrato, o pincel, o computador e a carta, uma vez por imagem. Cada seção tem um título centralizado e uma apresentação curta. Uma pincelada vermelha separa a introdução do conteúdo. A biografia, as competências e as tecnologias ficam sempre visíveis. A grade divide as habilidades em áreas de atuação e mantém as cores de cada marca, com ícones de 44 a 52 px acima dos nomes. A ação de contato tem um sublinhado vermelho. O contato leva diretamente ao formulário e a carta fica menor para deixar a casa à vista. Ao entrar em uma página interna em nanquim, três faixas de tinta atravessam a tela em 670 ms. Com movimento reduzido, a paisagem e o retrato aparecem prontos e a página dispensa o rastro e a transição entre rotas.

## Do's and Don'ts

### Do:

- **Do** — Mantenha o nome em uma linha e deixe a especialidade se ajustar ao espaço disponível.
- **Do** — Use as três marcas de tracos.png para preservar a textura e a direção das cerdas.
- **Do** — Mantenha o acesso aos projetos e o foco do teclado visíveis com movimento reduzido.
- **Do** — Mantenha as obras fixas nas paredes. Use a rolagem para deslocar a câmera pelo corredor.
- **Do** — Preserve a posição da obra ao voltar do estudo de caso.

### Don't:

- **Don't** — Evite peixes, linhas sobre as montanhas e mudanças bruscas entre margens.
- **Don't** — Evite sobrepor o rastro à edição de texto ou à pintura do link de projetos.
- **Don't** — Evite cobrir a casa com a navegação do rodapé.
- **Don't** — Evite recortar capturas de interface na ampliação e no estudo de caso.
- **Don't** — Evite bloquear o acesso ao rodapé depois da última obra.

---
version: alpha
name: twig
description: Identidade visual do twig, app web e desktop da Pitaiya. Brincalhão e limpo, só modo escuro por enquanto.
colors:
  # Superfícies (cinza neutro, sem matiz)
  background: '#121314'
  surface: '#1B1C1F'
  surface-raised: '#25272B'
  border: '#33363B'
  border-strong: '#4A4E55'
  text: '#ECEDEE'
  text-muted: '#9A9DA3'
  # Marca: rosa conduz a ação; verde só para sucesso e progresso
  primary: '#D6004A'
  primary-lip: '#99003A'
  on-primary: '#FFFFFF'
  primary-text: '#FF6B9A'
  brand-pink: '#F91461'
  success: '#92D16C'
  on-success: '#121314'
  # Perigo: vermelho alaranjado, longe do rosa da marca
  danger: '#FF5A36'
  danger-lip: '#B83A1E'
  on-danger: '#121314'
  # Criticidade de dívida (texto/ícone sobre o fundo)
  criticality-low: '#92D16C'
  criticality-medium: '#FFD166'
  criticality-high: '#FF9F43'
  criticality-critical: '#FF5A36'
  seed: '#0A0A0BBF'
  seed-light: '#ECEDEE0B'
typography:
  display:
    fontFamily: Nunito
    fontSize: 32px
    fontWeight: 900
    lineHeight: 1.15
    letterSpacing: -0.02em
  heading:
    fontFamily: Nunito
    fontSize: 24px
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: -0.01em
  title:
    fontFamily: Nunito
    fontSize: 18px
    fontWeight: 800
    lineHeight: 1.3
  body:
    fontFamily: Nunito
    fontSize: 15px
    fontWeight: 500
    lineHeight: 1.5
  body-sm:
    fontFamily: Nunito
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.45
  field-label:
    fontFamily: Nunito
    fontSize: 14px
    fontWeight: 700
    lineHeight: 1.3
  label:
    fontFamily: Nunito
    fontSize: 15px
    fontWeight: 800
    lineHeight: 1
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Nunito
    fontSize: 13px
    fontWeight: 800
    lineHeight: 1
    letterSpacing: 0.01em
  caption:
    fontFamily: Nunito
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.35
  code:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.5
rounded:
  sm: 8px
  control: 12px
  box: 16px
  full: 9999px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '5': 20px
  '6': 24px
  '8': 32px
  '10': 40px
  '12': 48px
  '16': 64px
motion:
  press:
    duration: 100ms
    timingFunction: ease-out
  base:
    duration: 150ms
    timingFunction: ease-out
  pop:
    duration: 320ms
    timingFunction: cubic-bezier(0.34, 1.56, 0.64, 1)
  reveal-in:
    duration: 400ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  reveal-out:
    duration: 200ms
    timingFunction: ease-in
  shake:
    duration: 300ms
    timingFunction: ease-in-out
components:
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.on-primary}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    height: 40px
    padding: 0 20px
  button-secondary:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    height: 40px
    padding: 0 20px
  button-ghost:
    textColor: '{colors.text-muted}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    height: 40px
    padding: 0 12px
  button-danger:
    backgroundColor: '{colors.danger}'
    textColor: '{colors.on-danger}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    height: 40px
    padding: 0 20px
  button-compact:
    typography: '{typography.label-sm}'
    rounded: '{rounded.sm}'
    height: 32px
    padding: 0 12px
  input:
    backgroundColor: '{colors.background}'
    textColor: '{colors.text}'
    typography: '{typography.body}'
    rounded: '{rounded.control}'
    height: 40px
    padding: 0 12px
  card:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    rounded: '{rounded.box}'
    padding: 20px
  dialog:
    backgroundColor: '{colors.surface-raised}'
    textColor: '{colors.text}'
    rounded: '{rounded.box}'
    padding: 24px
    width: 480px
  badge:
    backgroundColor: '{colors.surface-raised}'
    textColor: '{colors.text}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.full}'
    height: 24px
    padding: 0 10px
  tooltip:
    backgroundColor: '{colors.surface-raised}'
    textColor: '{colors.text}'
    typography: '{typography.body-sm}'
    rounded: '{rounded.sm}'
    padding: 6px 10px
  toast:
    backgroundColor: '{colors.surface-raised}'
    textColor: '{colors.text}'
    typography: '{typography.body}'
    rounded: '{rounded.control}'
    padding: 12px 16px
    width: 360px
  list-row:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    typography: '{typography.body}'
    rounded: '{rounded.control}'
    height: 56px
    padding: 8px 16px
  list-row-compact:
    typography: '{typography.body-sm}'
    height: 40px
    padding: 4px 12px
  table-header:
    backgroundColor: '{colors.background}'
    textColor: '{colors.text-muted}'
    typography: '{typography.label-sm}'
    height: 44px
    padding: 0 16px
  table-row:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    typography: '{typography.body}'
    padding: 12px 16px
  nav-item:
    textColor: '{colors.text-muted}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    height: 40px
    padding: 0 12px
  progress:
    backgroundColor: '{colors.surface-raised}'
    rounded: '{rounded.full}'
    height: 12px
  switch:
    backgroundColor: '{colors.border-strong}'
    rounded: '{rounded.full}'
    height: 24px
    width: 44px
  checkbox:
    backgroundColor: '{colors.background}'
    rounded: '{rounded.sm}'
    size: 20px
  link:
    textColor: '{colors.primary-text}'
    typography: '{typography.body}'
  nav-item-active:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    height: 40px
    padding: 0 12px
  progress-fill:
    backgroundColor: '{colors.success}'
    rounded: '{rounded.full}'
  focus-ring:
    backgroundColor: '{colors.brand-pink}'
  badge-criticality-low:
    backgroundColor: '{colors.surface-raised}'
    textColor: '{colors.criticality-low}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.full}'
    height: 24px
    padding: 0 10px
  badge-criticality-medium:
    backgroundColor: '{colors.surface-raised}'
    textColor: '{colors.criticality-medium}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.full}'
    height: 24px
    padding: 0 10px
  badge-criticality-high:
    backgroundColor: '{colors.surface-raised}'
    textColor: '{colors.criticality-high}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.full}'
    height: 24px
    padding: 0 10px
  badge-criticality-critical:
    backgroundColor: '{colors.surface-raised}'
    textColor: '{colors.criticality-critical}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.full}'
    height: 24px
    padding: 0 10px
  tab:
    textColor: '{colors.text-muted}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    height: 40px
    padding: 0 16px
  tab-selected:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    height: 40px
    padding: 0 16px
  textarea:
    backgroundColor: '{colors.background}'
    textColor: '{colors.text}'
    typography: '{typography.body}'
    rounded: '{rounded.control}'
    height: 96px
    padding: 10px 12px
  code-chip:
    backgroundColor: '{colors.surface-raised}'
    textColor: '{colors.text}'
    typography: '{typography.code}'
    rounded: '{rounded.sm}'
    padding: 2px 6px
  kbd:
    backgroundColor: '{colors.surface-raised}'
    textColor: '{colors.text-muted}'
    typography: '{typography.code}'
    rounded: '{rounded.sm}'
    height: 22px
    padding: 0 6px
  avatar:
    backgroundColor: '{colors.surface-raised}'
    textColor: '{colors.text}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.full}'
    size: 32px
  skeleton:
    backgroundColor: '{colors.surface-raised}'
    rounded: '{rounded.sm}'
  menu-item:
    textColor: '{colors.text}'
    typography: '{typography.body}'
    rounded: '{rounded.sm}'
    height: 36px
    padding: 0 12px
---

# twig — DESIGN.md

Este arquivo é a fonte da verdade da identidade visual do twig. Os tokens do topo valem como norma; o texto explica quando e como usá-los. Quem gerar interface (pessoa ou agente) deve conseguir montar uma tela fiel lendo só este arquivo.

Implementação: os componentes vivem em `packages/ui` (shadcn/ui sobre Radix, Tailwind CSS v4, ícones `lucide-react`) e são exportados por `@twig/ui`. As variáveis de `packages/ui/src/theme/theme.css` refletem estes tokens; componentes nunca escrevem cor, raio, contorno ou sombra à mão. **No código, use os componentes de `@twig/ui` antes de montar à mão.** Quando precisar de classes, os tokens viram estas classes do Tailwind:

| Token                                       | Classe                                                                                                                                                                                     |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `background` · `surface` · `surface-raised` | `bg-background` · `bg-card` · `bg-popover` (hover sem fundo: `bg-accent`)                                                                                                                  |
| `border` · `border-strong`                  | `border-border` · `border-input`, sempre com a utilidade `frame` (2px)                                                                                                                     |
| `text` · `text-muted`                       | `text-foreground` · `text-muted-foreground`                                                                                                                                                |
| `primary` · `on-primary` · `primary-text`   | `bg-primary` (`hover:bg-primary-hover`) · `text-primary-foreground` · `text-primary-text`                                                                                                  |
| `brand-pink`                                | `ring` (anel de foco, contorno de campo focado: `border-ring`)                                                                                                                             |
| `success` · `on-success`                    | `text-success` / `bg-success` · `text-success-foreground`                                                                                                                                  |
| `danger` · `on-danger`                      | `bg-destructive` / `text-destructive` · `text-destructive-foreground`                                                                                                                      |
| `criticality-*`                             | `text-criticality-low` … `text-criticality-critical`                                                                                                                                       |
| `seed` · `seed-light`                       | `fill-seed` · `fill-seed-light`, só no padrão de fundo (`SeedPattern`)                                                                                                                     |
| Relevo                                      | utilidade `lip` com `[--lip-color:var(--primary-lip)]` (compacto: `[--lip-depth:3px]`)                                                                                                     |
| Raios `sm` · `control` · `box` · `full`     | `rounded-sm` · `rounded-control` · `rounded-box` · `rounded-full`                                                                                                                          |
| Tipografia                                  | `text-display` · `text-heading` · `text-title` · `text-body` · `text-body-sm` · `text-label` · `text-label-sm`, com o peso do token (`font-black`, `font-extrabold`…); código: `font-mono` |

Componentes em `@twig/ui`: `Button` (`primary`, `secondary`, `ghost`, `danger`; tamanhos `md`, `sm`, `icon`, `icon-sm`; `loading`), `Input`, `Textarea`, `Select`, `Label`, `Checkbox`, `Switch`, `Card` (`interactive`), `Badge` (tons `neutral`, `success`, `low`…`critical`; `outlined`), `Count`, `Alert` (`info`, `success`, `warning`, `error`), `Dialog` + `DialogActions`, `Tabs`, `Menu`, `Tooltip`, `Toast`, `Progress`, `ListRow`, `EmptyState`, `AppShell` + `navigationLink`, `Logo`, `Code`, `Kbd`, `Avatar`, `Skeleton`, `Separator`, `Spinner`. A vitrine viva fica no Storybook (`pnpm --filter @twig/ui storybook`).

## Overview

O twig é uma ferramenta para desenvolvedores lidarem com dívida técnica: listas de dívidas, editor de Markdown, grafo de conhecimento. A identidade é **brincalhona, mas limpa** — referência em gitbybit.com e duolingo.com: formas arredondadas, contornos grossos, botões com relevo que afundam ao clicar, cores vivas da pitaya sobre um cinza escuro neutro.

O jeito brincalhão vem da **forma** (raio grande, relevo, contorno de 2px, fonte arredondada e pesada), não de enfeite, espaço sobrando ou animação constante. É uma ferramenta de trabalho: densa o bastante para listas longas, calma o bastante para horas de uso.

Só modo escuro por enquanto. O modo claro será desenhado depois; o mecanismo de tema continua no código, mas a interface não oferece o seletor.

## Colors

**Regra central: o rosa conduz, o verde comemora.** Rosa é a cor de toda ação e seleção: botão principal (incluindo "Resolver dívida"), link, ícone do item ativo na navegação, contador da aba selecionada, checkbox e switch ligados, foco. Verde aparece **só** como resultado: sucesso, progresso e dívida resolvida. Não existe botão verde. (Escolhido em 2026-12-05 comparando três variações da mesma tela; o registro está em `playground/shots.html`, variante A.)

**Superfícies, do fundo para cima:** `background` (página) → `surface` (cards, linhas de lista) → `surface-raised` (menus, diálogos, tooltips, toasts). Cinza neutro, sem puxar para rosa ou verde. Profundidade se mostra mudando de degrau, não com sombra difusa.

**Contornos:** `border` em tudo que tem contorno; `border-strong` para contorno de controles em repouso que precisam de mais presença (campos, checkbox) e como preenchimento do switch desligado.

**Texto:** `text` para conteúdo; `text-muted` para apoio (descrições, metadados, placeholders, itens de navegação inativos). Nunca texto abaixo de 4,5:1 de contraste.

**Rosa (marca):** os rosas da logo (`#E44B83` a `#FF0053`) **não aguentam texto branco** em cima (≈3,9:1). Por isso:

- `primary` (`#D6004A`), um rosa mais fundo, é o único rosa usado como **preenchimento** com texto branco (5,3:1);
- `primary-lip` é a borda de relevo dos elementos `primary`;
- `primary-text` é o rosa para **texto e ícones** sobre superfícies escuras (links, item selecionado);
- `brand-pink` é o rosa da logo, só para destaques gráficos (marcadores, anel de foco, contorno de campo focado), nunca atrás de texto. Barras de progresso são verdes (`success`).

**Verde:** `success` para sucesso, progresso e dívida resolvida (ícone do toast de sucesso, preenchimento da barra de progresso, badge "Resolvida"). Como texto ou ícone sobre o fundo escuro ele passa com folga (10:1). Se algum dia preencher algo com texto, o texto é escuro (`on-success`), nunca branco. Verde não tem relevo, porque nunca é clicável.

**Perigo:** `danger` é vermelho alaranjado, propositalmente distante do rosa. **O rosa nunca significa perigo** e o vermelho nunca significa ação principal. Texto sobre `danger` é escuro (`on-danger`).

**Criticidade de dívida:** escala `criticality-low` (verde) → `medium` (amarelo) → `high` (laranja) → `critical` (vermelho alaranjado). Usada como cor de ícone, ponto ou texto sobre o fundo escuro; em badges, use a cor no texto e um ponto, com fundo `surface-raised`. Nunca dependa só da cor: sempre acompanhe o nome do nível.

Rosa e verde nunca aparecem como dois botões lado a lado com o mesmo peso.

## Typography

**Nunito** em toda a interface (arredondada, pesos altos); **JetBrains Mono** para código, caminhos de arquivo e identificadores. As duas fontes são **embutidas no app** (o desktop funciona sem internet); não carregue de CDN no produto.

A hierarquia segue o que Apple (HIG), Material 3, IBM Carbon, GitHub Primer e Atlassian têm em comum: **poucos tamanhos com degraus claros, cada papel com um estilo fixo, e peso pesado guardado para poucos lugares**. Hierarquia vem de escolher o papel certo, nunca de um tamanho avulso.

| Papel                | Tamanho / peso    | Uso                                                                                             |
| -------------------- | ----------------- | ----------------------------------------------------------------------------------------------- |
| `display`            | 32 / 900, −0,02em | O título que abre uma tela inteira (login, tela vazia, boas-vindas). **No máximo um por tela.** |
| `heading`            | 24 / 800, −0,01em | Título da tela ou do diálogo.                                                                   |
| `title`              | 18 / 800          | Título de card, seção ou linha de lista.                                                        |
| `body`               | 15 / 500          | Texto corrido, conteúdo de controles, subtítulo logo abaixo de `display` ou `heading`.          |
| `body-sm`            | 13 / 500          | Metadados, ajuda abaixo de campos, tooltips, linhas compactas.                                  |
| `field-label`        | 14 / 700          | Rótulo de campo de formulário. Uma a três palavras, sem dois-pontos.                            |
| `label` / `label-sm` | 15 e 13 / 800     | **Só ações**: botões, abas, navegação, badges.                                                  |
| `caption`            | 12 / 600          | O menor texto: divisores ("ou"), letras miúdas. Nada menor que 12px.                            |
| `code`               | 13 / 500 mono     | Código e nomes técnicos.                                                                        |

Regras:

- **Peso 800–900 só em títulos (`display`, `heading`, `title`) e ações (`label`).** É o que dá o ar de desenho, e por isso não pode estar em todo lugar: se rótulo de campo, link e título têm o mesmo peso, nada se destaca. Rótulos de campo ficam em 700, texto em 500.
- **Ênfase vem de tamanho e peso antes de cor.** `text-muted` é para o que é secundário, não para criar hierarquia sozinho; texto muted nunca fica abaixo de 13px.
- **Degraus visíveis:** dentro de um mesmo bloco, dois textos de papéis vizinhos diferem em pelo menos um degrau da tabela; não invente 14px ou 16px fora dela (a exceção é `field-label`).
- **Títulos apertados, texto solto:** linha de 1,15–1,3 em títulos e 1,45–1,5 em texto. Tamanhos de 24px para cima ganham espaçamento entre letras negativo; o resto fica neutro.
- **Links** herdam o tamanho do texto em volta, com peso 700 e cor `primary-text`; links isolados de apoio (como "Esqueci a senha") usam `body-sm`.
- Em formulários comuns o placeholder nunca substitui o rótulo. A exceção é o **campo curto** (ver Components › Campo de texto), em que um ícone faz o papel do rótulo.

## Layout

Espaçamento em múltiplos de 4px (escala `spacing`). Densidade **média**:

- controles com 40px de altura (a altura é a face do controle; o relevo fica por fora, abaixo);
- **variante grande** de 48px (campos e botões) em formulários focados numa tarefa só, com poucos campos e a tela toda para eles: entrada, cadastro, recuperação de senha. Ali os campos e botões do mesmo formulário têm todos 48px;
- **variante compacta** de 32px (botão) e 40px (linha de lista) para tabelas densas, painéis do editor e barras de ferramentas. A navegação lateral **não** é compacta: usa `nav-item` de 40px;
- padding de card 20px, de diálogo 24px;
- espaço entre itens de lista: 8px; entre seções: 32px.

Estrutura do app:

- **Navegação lateral** à esquerda: 264px, fundo `background`, contorno direito 2px `border`, padding 16px, 16px entre os blocos. De cima para baixo:
  - **Seletor de organização** no lugar da logo: marca da pitaya num quadrado `surface-raised` de 32px, nome da organização em `label` e, abaixo, "Organização" (ou "Aguardando ativação" em `criticality-medium`) em `caption` `text-muted`, com `chevrons-up-down` à direita. Abre um menu com as organizações da pessoa (a atual com check, as que aguardam ativação com badge) e "Criar organização". A organização sai de dentro das páginas: não há mais seletor de organização no conteúdo.
  - **Itens de navegação**, sempre com ícone lucide (ver Navegação lateral, em Components). Grupos, se houver, separados por um rótulo de seção em `label-sm` `text-muted`, com 16px acima e 8px abaixo.
  - **A pessoa**, fixa no rodapé: avatar com iniciais, nome em `label` e e-mail em `caption` `text-muted`, com `chevrons-up-down`. Abre um menu com Idioma (opções com check) e Sair. Nada de seletores ou botões soltos no rodapé.
  - Os dois gatilhos (organização e pessoa) são transparentes, com 48px de altura mínima; no hover e aberto, ganham fundo `surface` e contorno 2px `border`. Os menus abrem colados ao gatilho, com 280px de largura.
  - Em build de desenvolvimento, um aviso tracejado acima da pessoa diz o que falta configurar. Nunca em produção.
- **Telas menores**: abaixo de 1024px a navegação encolhe para 72px, só com ícones (o nome aparece num tooltip à direita, e o seletor mostra só a marca). Abaixo de 640px ela vira uma gaveta de 280px aberta por um botão de menu numa barra superior, sobre o `overlay`, com o padrão revelar (abre 400ms, fecha 200ms); Escape ou um clique fora fecham.
- **Cabeçalho da página**: título em `heading`, subtítulo em `body-sm` `text-muted` logo abaixo (contexto como repositório e branch, nomes técnicos em `code`), ação `primary` alinhada à direita; 32px de espaço até o conteúdo.
- **Conteúdo** à direita, largura máxima de 1120px, margem de 32px. Listas ocupam a largura do conteúdo.

## Elevation & Depth

Não há sombras difusas. Profundidade vem de dois recursos:

1. **Degrau de superfície** — algo por cima fica no degrau seguinte (`surface` → `surface-raised`).
2. **Relevo (lip)** — só em elementos **clicáveis**: uma borda inferior sólida de 4px (`box-shadow: 0 4px 0 <cor-lip>`), fora da altura do elemento (reserve 4px de espaço abaixo). Ao pressionar, o elemento desce 4px (`translateY(4px)`) e o relevo some, como uma tecla. Na variante compacta, relevo e descida são de 3px. Com movimento reduzido, não há descida: o relevo apenas some.

Exceções que **não** levam relevo, mesmo sendo clicáveis: linhas de lista (abrem um detalhe, mas são conteúdo, não botão), itens de navegação, itens de menu, abas não selecionadas e botões `ghost`. Eles mostram que clicam pelo hover.

Cores do relevo: `primary-lip` para `primary`, `danger-lip` para `danger`, `border` para elementos neutros (botão secundário, card clicável, aba selecionada).

Diálogos e menus flutuantes: fundo `surface-raised`, contorno de 2px `border`, e uma camada escura atrás do diálogo (`#000` a 60%). Sem sombra projetada.

## Shapes

- Contorno padrão: **2px sólido**, cor `border`. Nunca 1px.
- Raios: `control` (12px) para botões, campos, linhas de lista, toasts; `box` (16px) para cards e diálogos; `sm` (8px) para checkbox, tooltip e variantes compactas; `full` para badges, switch e barras de progresso.
- Ícones: `lucide-react` com `strokeWidth` 2.25, tamanhos 16px (compacto) e 20px (padrão), herdando a cor do texto.
- Anel de foco (teclado): 2px `brand-pink`, afastado 2px do elemento. Sempre visível com `:focus-visible`. Exceção: campos de texto não ganham anel; o próprio contorno vira `brand-pink` (sem dobrar).
- Divisor: linha de 2px `border`, sem margem própria (o espaçamento vem do container).
- Barra de rolagem: 10px, polegar `border-strong` com raio `full`, trilho transparente.
- **Padrão de fundo**: telas sem conteúdo de trabalho (entrada, cadastro, erro de página) podem ter um padrão no fundo, nunca telas de trabalho. O padrão é feito de formas da pitaya (sementes: gotinhas escuras espalhadas), chapado e uniforme na tela toda, com contraste muito baixo sobre `background`, parado, e nunca atrás de texto solto: o conteúdo fica num card. Sementes escuras em `seed` e algumas claras em `seed-light`, para a textura aparecer em qualquer canto. Componente: `SeedPattern` em `@twig/ui`.

## Motion & Micro-interaction

- `press` (100ms) — afundar ao clicar.
- `base` (150ms) — mudanças de cor, abrir/fechar menus, tooltips.
- `pop` (320ms, com leve passada do ponto) — **só** em momentos de sucesso, como resolver uma dívida ou concluir uma etapa: um pulo curto de escala (1 → 1,08 → 1).
- `reveal-in` / `reveal-out` — **revelar no lugar**: uma linha que depende do que a pessoa digita ou escolhe (a senha depois de um e-mail válido, mais opções) abre ali mesmo, sem trocar de tela nem exigir clique extra. A altura cresce de 0 ao tamanho real enquanto o conteúdo aparece e desliza 8px (400ms, curva que freia forte no fim, conteúdo com 60ms de atraso); ao fechar, 200ms acelerando. O container acompanha a altura, sem pulo. Linhas fechadas ficam fora do teclado e dos leitores de tela (`inert`), e não ocupam espaço (o espaçamento fica dentro da linha). Uma linha aberta só fecha se a causa sumir (o campo foi esvaziado), nunca enquanto se edita.
- `shake` (300ms) — tremidinho horizontal curto (−6, 6, −4, 4px) no campo, **só** quando uma tentativa falha (senha errada, formato inválido ao confirmar), sempre junto da mensagem de erro, que é quem explica. No código: `useShake()` de `@twig/ui` (ref no elemento, `shake()` a cada tentativa).
- Nada se mexe sozinho: toda animação responde a uma ação da pessoa. Sem loops, sem animação de entrada em listas. **Única exceção:** o spinner, e só enquanto uma ação que a pessoa disparou está em andamento (dentro do botão que ela clicou). **Segunda exceção:** o skeleton, enquanto a tela carrega, _respira_ devagar (opacidade 1 → 0,45 → 1 em 1,6s, cada linha 150ms depois da anterior), sem brilho correndo; com movimento reduzido, fica parado.
- Com `prefers-reduced-motion: reduce`, remova deslocamentos, escalas e o `shake`; o revelar troca na hora. Mantenha só mudanças de cor.

## Voice & Content Strategy

- Fala com "você", frases curtas, verbo no começo dos botões ("Resolver dívida", não "Resolução").
- Leve e direto. Humor **só** em telas vazias e de sucesso, e sempre curto ("Nada por aqui. Seu código agradece.").
- **Nunca humor em erros.** Erro diz o que aconteceu e o que fazer, sem culpar quem usa.
- **Nunca mostre as entranhas do sistema.** A pessoa não vê API, servidor, endpoint, variáveis de ambiente (`VITE_*`), nomes de serviço (ms-provider…), códigos de status nem mensagens de exceção. A mensagem fala do que _ela_ queria fazer ("Não conseguimos carregar seus débitos"), não de quem falhou. O detalhe técnico vai para o console e para os logs.
- Mensagens de falha, pelo tipo:
  - **Sem internet**: "Você está sem internet. Quando a conexão voltar, a gente carrega seus débitos de novo." Sem botão: tenta de novo sozinho quando a conexão volta.
  - **Falha do nosso lado** (qualquer erro que a pessoa não causou nem resolve, inclusive serviço mal configurado): "Não conseguimos carregar seus débitos. O problema é do nosso lado. Tente de novo em alguns instantes." Com "Tentar de novo".
  - **Sessão expirada**: "Sua sessão expirou. Por segurança, entre de novo para continuar de onde parou." Com "Entrar".
  - **Recusa** (o dado mudou, conflito): diz o que mudou e o que fazer ("Esse débito mudou enquanto você editava. Recarregue para ver a versão atual.").
- O que só quem desenvolve precisa saber (serviço não configurado, login falso) aparece só em build de desenvolvimento, num aviso discreto, nunca no lugar do conteúdo.
- Termos técnicos ficam como os devs falam (commit, branch, PR); não traduza à força.
- Todo texto vem dos arquivos de tradução (pt e en). Sem mascote nesta versão.

## Components

Todos herdam: Nunito, contorno de 2px quando houver contorno, raios da escala, foco com anel `brand-pink`.

**Regras de hover, válidas para todos:**

- Preenchimento colorido (`primary`, `success`, `danger`): misture 8% de branco (`color-mix(in oklab, <cor>, white 8%)`).
- Elementos sem fundo (`ghost`, `nav-item`, `menu-item`, aba não selecionada): ganham o fundo **um degrau acima do container** (`surface` sobre `background`, `surface-raised` sobre `surface`, `border` sobre `surface-raised`) e o texto vira `text`. Pressionados, mantêm esse fundo e não descem.
- Elementos com contorno (botão secundário, card clicável, linha de lista, campo, checkbox): o contorno vira `border-strong` (campos e checkbox já são `border-strong`: o contorno vira `text-muted`).
- Switch: o preenchimento mistura 8% de branco, como os coloridos.

**Botões** (`button-primary`, `button-secondary`, `button-ghost`, `button-danger`, `button-compact`)

- `primary`: ação principal, no máximo um por área. Sem contorno, relevo `primary-lip`.
- `secondary`: fundo `surface`, contorno 2px `border`, relevo `border`.
- `ghost`: fundo transparente, sem contorno nem relevo. Para ações terciárias e de ícone.
- `danger`: ações destrutivas, sempre com confirmação. Sem contorno, relevo `danger-lip`.
- `compact`: modificador de tamanho (32px, raio `sm`, `label-sm`); relevo e descida de 3px.
- `lg`: 48px, padding 0 24px, para formulários focados (ver Layout).
- Pressionado: desce e perde o relevo. Desabilitado: 40% de opacidade, sem relevo, sem hover. Carregando: spinner de 16px no lugar do ícone, rótulo mantido, botão desabilitado.
- Ícone opcional à esquerda (20px; 16px no compacto), gap de 8px. Botão só de ícone: quadrado (40×40 ou 32×32), sempre com tooltip.

**Campo de texto** (`input`)

- Fundo `background`, contorno 2px `border-strong`, sem relevo (não é clicável no sentido de botão).
- Foco: contorno vira `brand-pink`. Erro: contorno `danger`, ícone do campo curto em `danger`, `shake` se veio de uma tentativa, e a explicação num **balão de feedback** logo abaixo (nunca só uma linha de texto solto).
- Rótulo acima (`field-label`, cor `text`), gap de 8px. Placeholder em `text-muted`. Texto de ajuda abaixo em `body-sm` `text-muted`.
- **Campo curto** (`Input` com `icon`): para campos de um valor só e cujo assunto um ícone diz sem ambiguidade, como e-mail e senha no login, busca e filtro. Sem rótulo visível: o ícone lucide de 20px fica dentro do campo, à esquerda (12px da borda, texto começa em 40px), e o placeholder vira a instrução curta ("Seu e-mail", "Sua senha", "Buscar dívidas"). O rótulo continua existindo para leitores de tela (`aria-label` ou rótulo oculto). Ícone em `text-muted`; `text` com foco; `danger` com erro. Em formulários com vários campos de dados (cadastro, configurações, dívida nova), use o rótulo visível.
- **Área de texto** (`textarea`): mesmas regras, altura mínima de 96px, cresce com o conteúdo.

**Checkbox e switch**

- Checkbox 20px, raio `sm`, contorno 2px `border-strong`; marcado: fundo e contorno `primary`, ícone de check branco de 14px (traço 3). Indeterminado: igual, com um traço horizontal no lugar do check. Rótulo à direita em `body`, gap de 8px; clicar no rótulo marca.
- Switch 44×24, preenchido `border-strong` quando desligado e `primary` quando ligado; bolinha branca de 16px com 4px de folga. Rótulo à esquerda ou à direita em `body`.

**Card** (`card`)

- Estático: fundo `surface`, contorno 2px `border`, plano.
- Clicável: o mesmo, mais relevo `border` e comportamento de pressionar.

**Tabela de débitos** (`table-header`, `table-row`) — débitos são vistos e tratados como planilha, porque é assim que a maioria das equipes já lida com eles.

- Um bloco `surface` com contorno 2px `border` e raio `box`; linhas separadas por 2px `border`, sem zebra. Cabeçalho de 44px em `background`, rótulos `label-sm` `text-muted`.
- Colunas, da esquerda para a direita, com larguras fixas (só Débito cresce):
  - seleção (checkbox);
  - **Débito**: o ícone do tipo (ver Tipos de débito), o título em `label` que abre o detalhe e uma linha abaixo. No tipo Código, essa linha é o arquivo e a linha em `code` 12px `text-muted`, com link para o arquivo no GitHub quando houver integração. Nos outros tipos, é o começo da descrição em `body-sm` `text-muted`, cortado em uma linha; sem descrição, só o título;
  - **Serviço**: o nome em `code`. Com a integração do GitHub, um link abaixo com a marca do GitHub de 14px e `org/repo` em 12/600 `text-muted` (rosa `primary-text` no hover), abrindo numa nova aba. Com vários serviços, o primeiro mais um chip "+N" (pílula de 20px com contorno) que abre a lista de todos, cada um com seu repositório. Sem serviço, "Sem serviço" em `text-muted`;
  - **Severidade**: badge de criticidade, a única vez que a cor aparece;
  - **Origem**: ícone de 16px e o nome (Scan `scan-search`, Manual `pencil-line`, Planilha `file-spreadsheet`);
  - **Prazo**: vencido em `danger` com "Vencido" abaixo; sem prazo, em `text-muted`;
  - **Tarefas**: o andamento no kanban, com a marca do kanban, uma barra de 48×6px (preenchimento `success`) e "2/5" (concluídas sobre o total). Sem itens ligados, "Sem tarefa" em `text-muted`. Quando tudo termina, `circle-check` em `success` com "4/4" e um botão `ghost` compacto "Resolver": o twig sugere, mas não resolve sozinho. Resolver dá o `pop` na linha, que sai, e um toast confirma;
  - ações.
- Colunas ordenáveis (Severidade, Prazo) têm o rótulo como botão com seta (`arrow-down`/`arrow-up` na ativa, `arrow-up-down` nas outras) e `aria-sort` no cabeçalho.
- Hover da linha: fundo `surface-raised` (o quadrado do tipo e o trilho da barra sobem para `border`). Selecionada: fundo `primary` a 10% sobre `surface`.
- Ações da linha: botão `ghost` de 32px com `ellipsis` abrindo um menu em grupos separados por linha de 2px: Ver detalhes, Editar, Atribuir responsável · Criar tarefa no kanban, Vincular tarefa existente · Aceitar risco, Marcar como resolvido · Excluir (em `danger`). Vincular abre um diálogo pequeno com um campo para o link; se for uma história, as subtarefas dela entram na conta sozinhas.
- **Seleção em massa:** com uma ou mais linhas marcadas, a barra de filtros dá lugar a uma barra `surface-raised` (raio `control`) com "N selecionados" e ações `ghost` compactas: Criar no kanban, Aceitar risco, Marcar como resolvido, Exportar, Excluir (`danger`) e X para limpar. O checkbox do cabeçalho marca a página e fica indeterminado com seleção parcial. "Criar no kanban" abre um diálogo com dois cartões de escolha, **um item por débito** ou **uma história com todos ligados**, e o botão diz o resultado ("Criar 3 tarefas" ou "Criar 1 história").
- Filtros: Tipo, Severidade, Origem e Serviço.
- Rodapé com "1–8 de 18 débitos" e paginação (botões `secondary` compactos com chevrons), em vez de "carregar mais".
- Responsivo:
  - abaixo de 1440px a coluna Origem sai (o filtro continua);
  - abaixo de 1024px a coluna Tarefas sai;
  - abaixo de 640px cada débito vira um cartão: checkbox e título no topo, ações à direita, severidade, serviço e prazo numa linha abaixo, as tarefas numa terceira linha. O ícone do tipo e o repositório saem.

**Tipos de débito** — todo débito tem um tipo, de uma lista fixa. Ele define o ícone e quais serviços o débito aceita:

| Tipo      | Ícone             | O que é                                                                                | Serviços     |
| --------- | ----------------- | -------------------------------------------------------------------------------------- | ------------ |
| Código    | `code-xml`        | Está no código de um serviço, em geral num arquivo. Débitos do scan são sempre Código. | exatamente 1 |
| Produto   | `package`         | Atalho ou decisão de produto fora do código: fluxo incompleto, regra provisória.       | 0 ou mais    |
| Avaliação | `clipboard-check` | Saiu de uma revisão (arquitetura, segurança, desempenho) e cobre vários serviços.      | 1 ou mais    |

O ícone fica num quadrado de 32px `surface-raised` com raio `sm`, ícone de 18px em `text-muted`, sem cor por tipo: a cor é da severidade. O nome do tipo aparece no tooltip e para leitores de tela. O tipo é independente da categoria, que continua sendo uma etiqueta livre (segurança, desempenho).

Um débito é o **problema**; o trabalho para resolvê-lo vive no kanban. Cada débito se liga a zero ou mais itens do kanban (uma história, subtarefas, ou os dois). Não existem sub-débitos no twig.

**Cartão de escolha** — para escolher entre poucas opções que mudam o que vem depois (tipo de débito, modo de criar no kanban). Um rádio por cartão, lado a lado (3 ou 2 colunas; empilhados abaixo de 640px): `surface`, contorno 2px `border`, raio `control`, relevo `border`, padding 12px, com o ícone num quadrado de 32px, o nome em 15/800 e uma frase em `body-sm` `text-muted`. Hover: contorno `border-strong`. Escolhido: contorno `primary-text`, relevo `primary-lip` e ícone `primary-text`. O foco do teclado mostra o anel no cartão.

**Novo débito** — diálogo de 600px. O tipo vem primeiro, em cartões de escolha, porque muda os campos:

- sempre: Título, Severidade e Prazo (opcional) lado a lado, e Descrição (opcional);
- **Código**: Serviço (um só, select) e Arquivo (opcional, `code`, "src/arquivo.ts:42") lado a lado;
- **Produto**: Serviços (opcional), em fichas;
- **Avaliação**: Serviços (pelo menos um), em fichas. Criar sem nenhum mostra o balão "Uma avaliação cobre pelo menos um serviço. Adicione os que ela revisou." e dá o `shake` no campo;
- em Produto e Avaliação, uma dica abaixo da descrição: o começo dela aparece na tabela.

Campo de fichas: parece um `input`, com cada serviço escolhido numa pílula `surface-raised` em `code` 13px com X para remover, e um select "Adicionar serviço" no fim que só lista o que ainda não foi escolhido.

**Linha de lista** (`list-row`, `list-row-compact`) — para listas que não são de débitos (integrações, membros).

- Cada linha é um bloco `surface` com contorno 2px `border` e raio `control`, separado por 8px.
- Altura **mínima** de 56px (40px no compacto); cresce para caber título e uma linha de metadados.
- Conteúdo: título (`title`) com metadados abaixo (`body-sm`, `text-muted`, separados por `·`) → badge → ações `ghost` à direita.
- Clicar na linha abre o detalhe. Hover: contorno `border-strong`. Selecionada: contorno `primary-text`. Sem relevo.

**Badge** (`badge`, `badge-criticality-*`)

- Pílula `surface-raised`, 24px, `label-sm`. Para criticidade: ponto de 8px da cor do nível + nome do nível, texto na cor do nível.
- Dentro de containers `surface-raised` (diálogos, menus), o badge ganha contorno 2px `border` para não sumir.
- Contador (número em abas e navegação): mesmo badge, 20px de altura, `label-sm`, cor `text-muted`.

**Abas** (`tab`, `tab-selected`)

- Lista horizontal, 40px de altura, 4px entre abas, padding 0 16px. Selecionada: fundo `surface`, contorno 2px `border`, relevo `border` (não afunda: já está selecionada). Não selecionadas: transparentes em `text-muted`; ao pressionar, descem 2px.
- Contador opcional depois do rótulo (badge contador).

**Select / menu** (`menu-item`)

- Gatilho igual ao `input` com chevron à direita. Menu: `surface-raised`, contorno 2px, raio `control`, padding 4px, abre 4px abaixo do gatilho. Itens de 36px, padding 0 12px, raio `sm`; item selecionado com ícone de check à direita.

**Navegação lateral** (`nav-item`, `nav-item-active`)

- Itens transparentes com ícone 20px + rótulo (gap de 8px), contador opcional à direita. **Todo item tem ícone** lucide, que identifica a seção sozinho quando a navegação encolhe: Débitos técnicos `list-todo`, Integrações `plug`, Organizações `building-2`.
- Hover: fundo `surface`, texto `text`.
- Ativo: fundo `surface`, contorno 2px `border`, texto `text` e ícone `primary-text`. O contorno e o ícone rosa distinguem o ativo do hover.

**Diálogo** (`dialog`)

- `surface-raised`, contorno 2px, raio `box`, 480px, camada atrás `#000` a 60%. Título `heading` com botão `ghost` de fechar (ícone X, 32×32) no canto superior direito. Texto `body`, 16px entre blocos. Ações alinhadas à direita com 12px entre si (secundário à esquerda do primário), 24px acima delas.

**Balão de feedback** — o que a pessoa precisa corrigir num campo. Bloco preenchido com a cor do tipo (`danger` com texto `on-danger`), raio `control`, padding 10px 12px, texto 14/600, ícone lucide de 18px à esquerda (`circle-alert`), e uma seta de 10px no topo, a 18px da esquerda, apontando para o campo. Fica 12px abaixo do campo e **abre no lugar** com o padrão revelar (empurra o resto, não cobre nada); fecha quando a pessoa volta a digitar no campo. A frase diz o que houve e como resolver ("E-mail ou senha incorretos. Confira e tente de novo."), sem humor. É anunciado a leitores de tela (`role="alert"`) e ligado ao campo por `aria-describedby`. Componentes: `FieldBubble` dentro de `Reveal`, em `@twig/ui`.

**Tooltip** (`tooltip`) — `surface-raised`, contorno 2px, `body-sm`, sem seta, 8px acima do elemento (abaixo se não couber), aparece após 400ms. Atalho de teclado opcional à direita em `kbd`.

**Toast** (`toast`) — 24px do canto inferior direito, `surface-raised`, contorno 2px, 360px. Ícone de 20px à esquerda colorido pelo tipo (`success`, `danger`; neutro em `text-muted`), botão `ghost` de fechar à direita; some em 5s (erros só somem ao fechar).

**Barra de progresso** (`progress`, `progress-fill`) — trilho `surface-raised`, preenchimento `success` com raio `full`; 12px de altura. Rótulo acima em `title` e porcentagem à direita em `body-sm` `text-muted`.

**Alerta** — bloco `surface`, raio `control`, padding 12px 16px, contorno 2px da cor do tipo e ícone de 20px na mesma cor; texto em `text`. Tipos: `danger` (erro), `criticality-medium` (aviso), `success` (sucesso), `border-strong` com ícone `text-muted` (informação).

**Link** (`link`) — `primary-text`, sem sublinhado; sublinhado de 2px no hover.

**Código inline** (`code-chip`) — nomes técnicos no meio de texto corrido: `surface-raised`, `code`, raio `sm`, padding 2px 6px. Em metadados e subtítulos (caminhos, branch), use só a fonte `code`, sem o chip.

**Tecla** (`kbd`) — atalhos: `surface-raised`, contorno 2px `border`, `code` em `text-muted`, 22px. Não é clicável, então não tem relevo.

**Avatar** (`avatar`) — círculo de 32px (24px no compacto), `surface-raised`, iniciais em `label-sm`; com foto, a imagem cobre o círculo, contorno 2px `border`.

**Skeleton** (`skeleton`) — blocos `surface-raised` com raio `sm`, **no formato exato do que vai chegar**: numa tabela, a própria tabela com o cabeçalho real e as mesmas larguras de coluna, cinco linhas com barras de larguras variadas (título e caminho em duas barras, severidade em pílula). Respira devagar (ver Motion), sem brilho correndo. A região tem `aria-busy` e um texto só para leitores de tela ("Carregando débitos").

**Spinner** — anel de 16px (traço 2,25) em `currentColor`, uma volta a cada 700ms. Só dentro de botões com ação em andamento (ver Motion). Com movimento reduzido, gira a uma volta a cada 1,5s (indicar progresso é essencial, então não para).

**Botão de login social** — botão `secondary` com a marca do provedor à esquerda em 20px e o nome do provedor; lado a lado quando houver um formulário de e-mail acima, ou "Continuar com <provedor>" em largura total quando estiverem sozinhos. Marcas vêm do Simple Icons em uma cor só (`currentColor`), nunca coloridas, para conviver com os ícones lucide (`BrandIcon` em `@twig/ui`).

**Tela de entrada (login)** — card de 400px centralizado sobre o padrão de sementes, sem logo nem título visível (o título existe só para leitores de tela). **Um formulário só, sem etapas nem troca de tela** (referência: o login do Render):

- E-mail visível desde o início, como campo curto (ícone `mail`, "Seu e-mail"), com o botão `primary` "Entrar" logo abaixo.
- A senha (campo curto, ícone `lock`, "Sua senha") está no formulário, fechada, e **se abre sozinha** com o padrão revelar assim que o e-mail tem formato válido (após uma pausa de ~350ms na digitação). "Esqueci a senha" fica abaixo do campo de senha, para o Tab ir do e-mail direto à senha.
- "Entrar" com e-mail inválido: mensagem no campo e `shake`. Com e-mail válido e senha ainda fechada: abre a senha e põe o foco nela. Senha errada: `shake` e mensagem.
- Campos e botões no tamanho `lg` (48px).
- Abaixo, uma linha divisória simples (2px `border`, sem texto) e os provedores lado a lado (botões de login social com a marca e o nome).
- "Ainda não tem conta? Criar conta" fica abaixo do card.
- Caminhos que ainda não existem (recuperar senha, criar conta, um provedor indisponível) aparecem mesmo assim e, ao clicar, um toast avisa que ainda não está pronto. Erros de um provedor aparecem num alerta `danger` abaixo dos provedores, porque não há campo para o balão apontar.
- Implementação: `LoginScreen` e `LoginForm` em `@twig/feature-auth`.

**Importar planilha** — botão `secondary` "Importar planilha" (`file-spreadsheet`) ao lado do `primary` "Novo débito" (só "Importar" em telas estreitas). Abre um diálogo de 600px em dois passos, sem trocar de tela:

1. **Escolher:** área de soltar com contorno 2px tracejado `border-strong`, raio `box`, ícone 40px, "Arraste a planilha para cá", limites (.xlsx, até 5 MB e 1.000 linhas) e o botão "Escolher arquivo"; no hover ou arrastando, contorno `primary-text` e fundo `primary` a 8%. Abaixo, as colunas aceitas em `code` (obrigatórias com `*` rosa: Título, Severidade; opcionais: Tipo, Serviço, Arquivo, Prazo, Descrição), a regra "sem Tipo, a linha vale como Código; vários serviços vão separados por vírgula" e o link "Baixar modelo".
2. **Revisar:** o arquivo (nome, linhas lidas, "Trocar arquivo"), dois números lado a lado (prontos, com `circle-check` em `success`; com problema, com `circle-alert` em `danger`), a lista do que precisa de ajuste ("Linha 7 · A severidade "urgente" não existe. Use Crítica, Alta, Média ou Baixa.") e uma prévia das primeiras linhas (com o tipo). As regras de serviço de cada tipo também valem aqui ("Um débito de Código fica em um serviço só, e essa linha tem 3. Use Avaliação ou separe em linhas."). A ação diz o que vai acontecer: "Importar 21 débitos". Linhas com problema ficam de fora, sem bloquear as outras.

Ao terminar, o diálogo fecha e um toast de sucesso confirma ("21 débitos importados. Eles aparecem com origem Planilha."). Abaixo de 640px, as ações do diálogo se empilham em largura total, com a principal em cima.

**Estado vazio** — centralizado. Ícone lucide de 48px em `text-muted` → 16px → título → 8px → uma frase em `text-muted` (máximo de 360px de largura) → 24px → no máximo uma ação `primary`. Título em `display` quando a tela inteira está vazia; `heading` quando é só uma seção ou card. Sem ilustração nesta versão. Variações:

- **sem nada ainda**: pode ter humor curto ("Nenhum débito por aqui… seu código agradece");
- **sem resultado com filtros**: ícone `search-x`, e a ação é `secondary` "Limpar filtros";
- **sem organização**: ícone `building-2`, ação `primary` "Criar organização".

**Estado de erro** — quando o conteúdo de uma tela não carrega, o erro **ocupa o lugar do conteúdo**, no mesmo formato do estado vazio (nunca um alerta solto no topo com a tela quebrada embaixo). Ícone de 48px: `wifi-off` em `text-muted` (sem internet), `cloud-alert` em `danger` (falha do nosso lado), `key-round` em `text-muted` (sessão expirada). Título em `heading`, frase em `text-muted` seguindo Voice, e no máximo uma ação: `secondary` "Tentar de novo" com `rotate-cw`, ou `primary` "Entrar". Sem internet, em vez de botão, um spinner com "Esperando a conexão". Anunciado com `role="alert"` (ou `status`, sem internet). O alerta fica para erros de uma **ação** (salvar, convidar), perto de onde ela aconteceu.

**Casca do app** (`AppShell` em `@twig/ui`) — sidebar de 264px a partir de 1024px; entre 640 e 1023px vira um trilho de 72px só com ícones, cujo nome aparece num tooltip ao passar o mouse (`data-tip`); abaixo de 640px, uma barra no topo com o botão de menu abre a sidebar como gaveta de 280px sobre um véu (Esc e clicar num link fecham; fechada, ela fica `inert`). No topo, o **seletor de organização**: avatar quadrado, nome e "Organização" (ou "Aguardando ativação" em `criticality-medium`); o menu lista as organizações da pessoa, marca a atual com `check`, mostra "Aguardando" nas não ativas e termina com "Criar organização" e "Entrar com convite". No pé, a **pessoa**: avatar, nome e e-mail; o menu tem Configurações, Ajuda e feedback, o idioma (cada um escrito nele mesmo) e Sair. As classes compartilhadas ficam em `shell-classes.ts` (`navigationLink`, `navigationLabel`, `sidebarButton`, `hiddenInRail`).

**Página** — conteúdo com no máximo 1120px, padding 32px (24px abaixo de 1024px, 16px no celular), título em `heading`, uma linha em `text-muted` abaixo e as ações à direita. Configurações em **seções**: título e frase à esquerda (280px), controles à direita; abaixo de 1024px, empilhados. Grupos de opções ficam em **linhas** num bloco `surface` com contorno (ícone, título, frase e o controle no fim); a **zona de perigo** usa o mesmo bloco com o contorno em `danger` a 45% e botões `secondary` com texto `danger`.

**Catálogo de integrações** — inspirado nas telas de conectores de assistentes de IA, mas a conexão vale para a **organização**, nunca para a conta; o subtítulo diz isso ("vale para toda a organização X"). Abas por categoria (Todas, Código, Kanban, Comunicação, Observabilidade, Documentação) e uma busca à direita; dois grupos, **Conectadas** e **Disponíveis** (as que conectam primeiro, as "Em breve" por último). Cada integração é um cartão-link de 3 colunas (2 abaixo de 1024px, 1 no celular): a marca num quadrado `surface-raised` de 44px, o selo "Conectada" (`success`) ou "Em breve", o nome em `title`, a categoria e uma frase; a conectada mostra "2 contas · 5 repositórios" no pé. Membros veem um aviso com `lock`: só donos conectam e mudam.

**Página de uma integração** — voltar ("← Integrações"), a marca em 56px, o nome com o selo e a frase; a ação principal ("Conectar") só para donos. Coluna principal: Sobre; **O que a Pitaiya pode fazer**, em linhas com ícone, terminando no que ela **nunca** faz (`shield-check`); no GitHub, Contas conectadas (com "Suspensa" em `criticality-high` e a explicação), a tabela de repositórios com um `Switch` por configuração e Desconectar (leva ao GitHub). À direita, um resumo de 280px: situação, categoria, contas, repositórios e desde quando. A volta do GitHub mostra o resultado no topo da página: `success`, ou `danger` com "Tentar de novo".

**Porta ainda fechada** — o que está na tela mas não existe ainda (importar a planilha, criar no kanban, Jira, excluir a conta) funciona como botão normal e, ao usar, mostra um toast neutro dizendo que ainda não está pronto ("A importação de planilhas ainda não está pronta."). Nunca um botão desabilitado sem explicação.

**Formulários de criação** — protótipo no artifact "twig — formulários de criação" (Novo débito no desktop e no celular, Criar organização, Convidar pessoas, Entrar com convite). Valem para todo formulário que cria algo:

- Uma coluna, rótulo em cima (`field-label`, 700), ajuda embaixo em `muted-foreground`. A ajuda vira o erro no mesmo lugar, em `destructive`, com a borda do campo em `destructive` e `aria-invalid`. Nunca rótulo flutuante nem placeholder no lugar do rótulo: o placeholder só mostra um exemplo.
- Como a maioria dos campos é obrigatória, só os outros levam "(opcional)", em `muted-foreground`. Sem asterisco.
- Validar ao sair do campo, nunca enquanto a pessoa digita. Ao enviar com erro, o foco vai para o primeiro campo errado. A exceção é o que dá para conferir na hora sem atrapalhar: endereço já em uso, e-mail inválido virando chip vermelho.
- Ação principal à direita do rodapé (no celular, ocupando a largura, presa embaixo), dentro do `<form>`: Enter envia. O texto do botão diz o que acontece ("Criar débito", "Enviar 3 convites"), nunca "Salvar" ou "OK".
- Escolha entre poucas opções que mudam o resto (tipo do débito, papel) vira **cartões de rádio**: título, uma frase e o rádio, borda `primary` e fundo `primary` a 12% quando marcado. Abaixo de 5 opções, nada de select.
- No celular, o formulário é uma tela cheia com "X" à esquerda do título e o botão principal no rodapé. Campos com 48px de altura e 16px de texto (o iOS não dá zoom).
- No código: `Dialog size="form"` (680px; tela cheia abaixo de `sm`, com `DialogActions` presa embaixo) e `status` ao lado do título. Um diálogo com campos abre focado no primeiro campo. No web, `Field` tem `hint` (a ajuda que vira o erro), `optional` e `prefix` (o `twig.app/` do endereço).

**Novo débito** — no desktop, um diálogo focado de 680px sobre a lista (atalho C, Esc fecha). Primeiro o **tipo**, em três cartões; só depois de escolher aparecem os campos daquele tipo (Código pede Serviço e mostra Arquivo e linha; Produto e Avaliação têm Serviços opcionais). Severidade e prazo ficam em **chips de propriedade** abaixo dos campos (Média e Sem prazo de início). Fechar no X ou no Esc **guarda o rascunho** ("Rascunho guardado" no cabeçalho, e o botão da página vira "Continuar rascunho"); só "Cancelar" com algo escrito pergunta "Descartar este rascunho?", na própria barra do rodapé. "Criar outro em seguida" mantém o diálogo aberto com o mesmo tipo. Ctrl/⌘ + Enter cria. Ao criar, um toast com o título.

**Kanban do débito** — no diálogo do débito, abaixo de Salvar (salva na hora, fora do formulário): cada item ligado numa linha (marca, chave como link, tipo, "Concluído" e desligar). Embaixo, colar o link (Jira, Linear ou issue do GitHub) e escolher o tipo. Com todos concluídos, um `Alert` `success` sugere "Resolver"; o débito só resolve quando a pessoa clica.

**Criar organização** — nome e **endereço** (`twig.app/` fixo à esquerda, o identificador em mono). O endereço segue o nome até a pessoa editar; ✓ e "Disponível" em `success` quando livre; já em uso mostra o erro com uma sugestão (hoje ao enviar, porque não há rota para consultar antes). A ajuda avisa que não dá para trocar depois. Depois de criar, uma tela de sucesso que leva a Convidar pessoas (ou "Agora não").

**Convidar pessoas** — um campo de e-mails que vira **chips**: vírgula, espaço, Enter ou colar uma lista separa; Backspace com o campo vazio tira o último. Chip inválido ou de quem já é membro fica em `destructive` e a ajuda conta quantos. Papel em cartões (Membro, já marcado; Dono), cada um dizendo o que pode. O botão conta os convites. Ao gerar, cada e-mail recebe um código próprio, com "Copiar" e a validade, e "Copiar todos" no rodapé.

**Entrar com convite** — um campo só, em mono, que aceita o código ou o link inteiro colado. "Continuar" confere e mostra a organização (nome, pessoas, quem convidou, o papel) antes de entrar: a pessoa confirma em "Entrar em Pitaiya". Código errado ou vencido: "Esse convite não existe ou expirou. Peça um novo a quem convidou."

## Do's and Don'ts

**Faça**

- Use relevo só em clicáveis; ele é o sinal de "isso clica".
- Use contorno de 2px e os raios da escala em tudo.
- Use rosa preenchido só com o tom `primary`; rosa em texto só com `primary-text`.
- Acompanhe toda cor de criticidade com o nome do nível.
- Mantenha um único botão `primary` por área.

**Não faça**

- Não use sombras difusas nem brilho.
- **Nunca use degradê**, em lugar nenhum: nem em fundos, nem em máscaras de padrões, nem em brilhos. Profundidade e destaque vêm de cor sólida, degrau de superfície e relevo.
- Não ponha texto branco sobre os rosas da logo nem sobre o verde.
- Não use rosa para perigo nem vermelho para ação principal.
- Não use contorno de 1px, cantos retos ou raios fora da escala.
- Não anime nada sozinho nem coloque humor em mensagens de erro.
- Não escreva cores, raios ou sombras à mão nos componentes; use os tokens.

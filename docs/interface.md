# Interface do web logado

Decidida em 2026-12-06 com o grilling. Na última rodada, a pessoa pediu para seguir com todas as recomendações sem novas perguntas, então cada pergunta abaixo tem a recomendação aceita. Revise e mude o que não fizer sentido: o protótipo fica em `packages/ui/playground` e o app em `apps/web`.

## Checklist (fora desta entrega)

- [ ] Abrir no Jira as tarefas da modelagem de débitos e dos formulários (lista em `planning_and_context/roadmap-formularios-debitos.md`). Contrato, `ms-debt-manager` e `ms-provider` já estão feitos, só locais.
- [ ] Ler a planilha `.xlsx` de verdade na importação (hoje, escolher o arquivo avisa que ainda não está pronto).
- [ ] Integrações além do GitHub: Jira, Linear e as outras do catálogo (hoje, só a porta).
- [ ] Criar item no kanban a partir do débito (hoje, só vincular um link colado).
- [ ] Renomear e excluir organização, exportar dados, excluir conta e sair de todas as sessões: falta API.
- [ ] Notificações por e-mail: as escolhas ficam só neste navegador até existir envio.
- [ ] Nome e foto no perfil: a sessão só traz o e-mail.
- [ ] Modo claro (o tema está fixo no escuro).
- [ ] Páginas de Termos de uso e Política de privacidade.
- [x] Adaptar o desktop ao `AppShell` novo.
- [x] Contagem de débitos abertos na API (`GET /debts/summary`).
- [x] Ações em massa na API (`POST /debts/bulk`).
- [x] Levar os formulários novos (rodada 6) para o React.
- [ ] Enviar o convite por e-mail: precisa de API (hoje o convite é um código por e-mail, para copiar).
- [ ] Rever o protótipo `app.html` com o que mudou no React (tabs que rolam no celular, filtros em duas colunas).

## Como ver

`pnpm --filter @twig/web dev:demo` (porta 5174) abre o web com o login falso e **dados de demonstração**, mesmo com o `.env.local` apontando para o Firebase: o modo `demo` lê o `.env.demo`, que esvazia as variáveis. Sem nenhum endereço de API, um build de desenvolvimento usa as fakes de `@twig/api-client/testing` (preenchidas para quem entra, em `apps/web/src/dev/demo.ts`) e avisa na sidebar. Um build de produção nunca faz isso: sem endereço, a tela diz que não conseguiu carregar.

## Decidido ao construir

- O GitHub volta para `/integrations?organization=…&github=…` (contrato do ms-integrations); a rota leva para `/integrations/github` com o resultado.
- O identificador da organização nova segue o nome ("Pitaiya Labs" → `pitaiya-labs`) até a pessoa digitar outro.
- Tipo, serviços e kanban do débito vêm do contrato 0.2.0 (`kind`, `service_ids`, `links`, `resolution_suggested`); o filtro de tipo, o resumo e as ações em massa são da API.
- Convidar: um código por e-mail, para copiar (sem link e sem envio). Papéis Membro e Dono, porque o contrato não tem admin. "Entrar com convite" aceita o código ou um link com `?invitation=`.
- Criar organização: o endereço em uso aparece ao enviar (409 vira erro no campo), não enquanto digita: não há rota de consulta. A lista de organizações recarrega só ao fechar o diálogo, para a tela de sucesso não sumir; "Convidar pessoas" ali abre Membros com o convite aberto (`?invite=true`).
- Diálogos com campos abrem focados no primeiro campo, não no X.
- A seção Kanban do débito fica abaixo de Salvar: os links salvam na hora, fora do formulário.
- O rascunho do Novo débito fica no `localStorage` em `twig:debt-draft:<email>:<org>`.
- O formato das datas (curta ou numérica) é uma preferência deste navegador, lida pela tabela de débitos.
- `cn` do `@twig/ui` passou a conhecer a escala de tipos do tema: antes, `text-body-sm` sumia quando vinha uma cor depois (o selo dentro de títulos crescia).

## Rodada 1: escopo e estrutura

**Q1 · Quais telas existem.** Débitos técnicos, Integrações (catálogo e detalhe de cada integração), Organização (configurações da organização atual: Geral e Membros), Configurações pessoais (Perfil, Preferências, Notificações, Segurança e privacidade), Página não encontrada e Erro inesperado. Ficam para depois: Plano e cobrança, Auditoria, Central de ajuda, notificações dentro do app e chaves de API.
➡️ Aceito.

**Q2 · Navegação.** Na sidebar: Débitos técnicos (`list-todo`), Integrações (`plug`) e Organização (`building-2`). "Organizações", no plural, vira **Organização**: as configurações da que está escolhida. Listar, criar e entrar com convite vão para o seletor de organização, no topo. O menu da pessoa ganha **Configurações** (`settings`) e **Ajuda e feedback** (`life-buoy`), além de Idioma e Sair.
➡️ Aceito.

**Q3 · Endereços.** `/integrations`, `/integrations/$integration`, `/organization?tab=general|members` e `/settings?tab=profile|preferences|notifications|privacy`. A organização continua em `?organization=` em todas as telas que dependem dela.
➡️ Aceito.

**Q4 · Só interface.** Num build de desenvolvimento sem endereço de API, o app usa **dados de demonstração** pelo mesmo caminho do código real (um `fetch` falso), e a sidebar mostra o aviso tracejado "Dados de demonstração". Em produção, sem API, aparece a falha genérica. Ações que ainda não têm backend são portas falsas: aparecem, e um toast avisa que ainda não estão prontas.
➡️ Aceito.

**Q5 · Integração é da organização, não da conta.** O texto sempre diz para qual organização é ("Conectado a Pitaiya"), quem conectou e quando. Só donos conectam, configuram e desconectam. Membros veem tudo em modo leitura, com o aviso "Só donos da organização mudam as integrações".
➡️ Aceito.

## Rodada 2: Integrações

**Q6 · Catálogo, no estilo das telas de conectores de assistentes de IA.** Cabeçalho "Integrações" com a frase "Conecte as ferramentas do time. O que você conectar vale para toda a organização." Abaixo, busca e filtros por categoria em abas (Todas, Código, Kanban, Comunicação, Observabilidade, Documentação). Primeiro a seção **Conectadas**, depois **Disponíveis**, em grade de cartões (3 colunas, 2 em telas médias e 1 no celular). Cada cartão tem: a marca num quadrado de 40px, o nome, a categoria, uma frase sobre o que a integração faz e a situação (Conectada, com ponto verde; Em breve; ou nada). O cartão inteiro abre o detalhe.
➡️ Aceito.

**Q7 · Catálogo inicial.**

- Código: GitHub (real), GitLab, Bitbucket.
- Kanban: Jira, Linear, Trello.
- Comunicação: Discord, Google Chat.
- Observabilidade: Sentry, Datadog, PagerDuty.
- Documentação: Notion.

Marcas monocromáticas do Simple Icons. Só o GitHub conecta de verdade. Jira e Linear oferecem "Conectar" como porta falsa. As outras mostram "Em breve", sem botão.
➡️ Aceito.

**Q8 · Detalhe da integração** (`/integrations/github`). Voltar ("Integrações"), a marca de 48px, o nome, a situação e a ação principal (Conectar, ou Gerenciar no GitHub). À esquerda: "Sobre", "O que a Pitaiya pode fazer" (permissões em lista com ícones) e, no GitHub, as contas conectadas e a tabela de repositórios com os switches de comentar PRs e Check Run. À direita, um resumo: categoria, conectada por, desde quando e documentação. No fim, a zona de perigo "Desconectar": no GitHub, ela leva às configurações do app no GitHub.
➡️ Aceito.

**Q9 · Volta do GitHub** (`?github=connected|refused`). "Conectado" vira toast de sucesso. "Recusado" vira alerta de erro no topo do detalhe, com "Tentar de novo".
➡️ Aceito.

## Rodada 3: Organização

**Q10 · Abas.**

- **Geral:** nome, identificador (só leitura, com copiar), situação da ativação e a zona de perigo: "Sair da organização" (real) e "Excluir organização" (só donos, porta falsa).
- **Membros:** tabela com avatar, e-mail, papel, data de entrada e ações (Remover, ou Sair na própria linha), e o botão "Convidar pessoa", que abre o diálogo de convite (e-mail e papel) e mostra o código uma única vez.

➡️ Aceito.

**Q11 · Criar organização e entrar com convite.** São diálogos abertos pelo seletor de organização ("Criar organização", "Entrar com convite") e pelo estado "sem organização". A página de lista some.
➡️ Aceito.

**Q12 · Membros no celular.** Viram cartões, como os débitos.
➡️ Aceito.

## Rodada 4: Configurações pessoais

**Q13 · Perfil.** Avatar com as iniciais e o e-mail da conta (só leitura, "Vem da sua conta de login"). Nome e foto são portas falsas até a sessão trazer esses dados.
➡️ Aceito.

**Q14 · Preferências.** Idioma (real). Tema em cartões de escolha: Escuro escolhido, Claro "Em breve". Mostrar datas como "28 nov" ou "28/11/2026".
➡️ Aceito.

**Q15 · Notificações.** Switches para e-mail:

- débito crítico novo;
- prazo perto de vencer (3 dias antes);
- débito vencido;
- resumo semanal;
- convites e mudanças na organização.

Um alerta informativo avisa que os e-mails ainda não são enviados e que as escolhas ficam guardadas neste navegador.
➡️ Aceito.

**Q16 · Segurança e privacidade.**

- **Formas de entrar:** e-mail e senha, Google; GitHub "Em breve".
- **Sessões:** este navegador ("Agora"), e "Sair de todas as outras sessões" como porta falsa.
- **Seus dados:** "Exportar meus dados" como porta falsa.
- **Zona de perigo:** "Excluir minha conta", com um diálogo que pede para digitar o e-mail, e depois porta falsa.
- No rodapé: Termos de uso e Política de privacidade.

➡️ Aceito.

## Rodada 5: telas essenciais

**Q17 · Página não encontrada.** No formato do estado vazio, com o ícone `map-pin-off`, "Essa página não existe" e "Voltar aos débitos", dentro do shell.
➡️ Aceito.

**Q18 · Erro inesperado** (o app quebrou). Estado de erro com `cloud-alert` em danger, "Algo deu errado do nosso lado" e "Recarregar a página". Os detalhes vão para o console, nunca para a tela.
➡️ Aceito.

**Q19 · Sem permissão.** Não existe uma página para isso: o que a pessoa não pode fazer aparece desabilitado, com o motivo ao lado ("Só donos…").
➡️ Aceito.

**Q20 · Ajuda e feedback.** Um diálogo com um link para a documentação e um campo "Conte o que achou". Enviar é porta falsa.
➡️ Aceito.

## Rodada 6: formulários de criação

Pedida em 2026-12-06: os formulários de criação não agradavam. As perguntas saíram da pesquisa abaixo, e a pessoa pediu de novo para aceitar todas as recomendações. O protótipo está no artifact "twig — formulários de criação" (https://claude.ai/artifact/MHeaKgQ8XYANDisbKBqZo1), e as regras ficaram em `packages/ui/DESIGN.md` (Formulários de criação).

Referências: [NN/g, design de formulários](https://www.nngroup.com/articles/web-form-design/), [Baymard, validação inline](https://baymard.com/blog/inline-form-validation), [GOV.UK, páginas de pergunta](https://design-system.service.gov.uk/patterns/question-pages/), [Atlassian, formulários](https://atlassian.design/patterns/forms), [Carbon, formulários](https://carbondesignsystem.com/patterns/forms-pattern/) e [fluxos de criação](https://v10.carbondesignsystem.com/community/patterns/create-flows), [Linear, criar issues](https://linear.app/docs/creating-issues), [Stripe Apps, design](https://docs.stripe.com/stripe-apps/design), [Polaris, layout de formulário](https://polaris.shopify.com/components/layout-and-structure/form-layout), [SaaSFrame, convites](https://www.saasframe.io/blog/invite-team-members-ux-examples), [Smashing, validação inline](https://www.smashingmagazine.com/2022/09/inline-validation-web-forms-ux/).

**Q21 · Layout.** Uma coluna, rótulo em cima, ajuda embaixo (NN/g, Baymard). Nada de rótulo flutuante.
➡️ Aceito.

**Q22 · Obrigatório ou opcional.** Marcar só a minoria: aqui, "(opcional)" nos opcionais, sem asterisco (Carbon, Queensland Health).
➡️ Aceito.

**Q23 · Quando validar.** Ao sair do campo; ao enviar, foco no primeiro erro; a ajuda vira o erro no mesmo lugar (Smashing, Atlassian).
➡️ Aceito.

**Q24 · Botões.** Principal à direita, dentro do form (Enter envia), com o verbo do que acontece; no celular, largura toda no rodapé (Polaris).
➡️ Aceito.

**Q25 · Onde mora o Novo débito.** Diálogo focado de 680px no desktop e tela cheia no celular, em vez do diálogo estreito de hoje (Carbon: formulário médio, contexto da lista ao fundo; Stripe FocusView).
➡️ Aceito.

**Q26 · Ordem do Novo débito.** Tipo primeiro, em cartões; os campos aparecem conforme o tipo (revelação progressiva). Severidade e prazo em chips, como as propriedades do Linear.
➡️ Aceito.

**Q27 · Fechar sem criar.** X e Esc guardam o rascunho; só Cancelar com conteúdo pede para descartar (Linear guarda rascunho, Stripe confirma antes de perder). "Criar outro em seguida" e Ctrl/⌘ + Enter.
➡️ Aceito.

**Q28 · Criar organização.** Nome e endereço `twig.app/…` que segue o nome, mostra se está livre na hora e avisa que é para sempre; depois, convidar o time.
➡️ Aceito.

**Q29 · Convidar.** Vários e-mails como chips (colar uma lista funciona), papel Membro por padrão em cartões com o que cada um pode, e o código do convite como atalho (SaaSFrame).
➡️ Aceito.

**Q30 · Entrar com convite.** Um campo que formata o código e aceita o link; antes de entrar, mostra a organização e o papel para a pessoa confirmar.
➡️ Aceito.

## Já decidido antes (débitos)

Tabela de débitos, tipos (Código, Produto, Avaliação), link do repositório, coluna Tarefas, ações de kanban, importação de planilha, estados de erro e sidebar nova: veja `packages/ui/DESIGN.md`. Os campos `kind`, `service_ids` e `links` estão no contrato 0.2.0 do `ms-debt-manager`.

# Arquitetura do twig

Decidida em uma entrevista de desenho em 2026-12-02. **Implementadas as etapas 1 a 8** da [ordem de construção](#ordem-de-construção), a 7 e a 8 só contra contratos (os serviços ainda não implementam as rotas); nada foi publicado.

## Produto

O `twig` é o monorepo dos dois frontends da Pitaiya.

| App     | Para quê                                                            |
| ------- | ------------------------------------------------------------------- |
| web     | integrações, configurações e débitos técnicos                       |
| desktop | leitura do grafo de serviços, visualização e edição da documentação |

**A web exige cadastro. O desktop não:** como o Obsidian, ele abre e trabalha com os repositórios da máquina sem conta nenhuma. A conta dá acesso ao que vem de fora (decidido em 2026-12-03, revendo o login obrigatório da entrevista):

| Desktop   | O que alcança                                                                             |
| --------- | ----------------------------------------------------------------------------------------- |
| sem conta | só os repositórios locais: grafo, leitura e edição do conteúdo                            |
| com conta | também o grafo das organizações da pessoa, montado pelo `ms-context-manager` (só leitura) |

Sem conta, o desktop não alcança a CI nem o observer. Uma landing page pública pode vir depois, como outro app (`apps/site`), sem mudar este desenho.

## Monorepo

pnpm + Turborepo. Os pacotes são consumidos dentro do repo e **não** são publicados no npm.

```
apps/
  web/                React SPA com Vite
    src/features/
  desktop/            Electron (electron-vite)
    src/main/  src/preload/
    src/renderer/features/
packages/
  ui/                 componentes e tema, com o Storybook
  feature-auth/       login, usado pelos dois apps
  i18n/               idiomas
  knowledge/          leitura de arquivos, blocos de Markdown e grafo
  api-client/         clientes das APIs, gerados no build a partir dos OpenAPI
  config/             TypeScript, ESLint e Prettier compartilhados
```

A transformação de documentos em grafo fica em `knowledge`, puro e testado, que o leitor local e o servidor alimentam.

### Onde mora uma feature

Nasce dentro do app. Vai para `packages/feature-<nome>` quando o segundo app precisar dela.

```
features/<nome>/
  api/          chamadas e hooks do Query
  components/   componentes só desta feature
  hooks/
  model/        tipos, validação e regras puras
  locales/      pt-BR.json e en.json
  index.ts      única porta de entrada
```

Pastas vazias não são criadas. As rotas ficam no app e apenas montam features.

### Regras de importação (cobradas pelo lint)

| Quem                  | Pode importar          | Não pode                                 |
| --------------------- | ---------------------- | ---------------------------------------- |
| app                   | pacotes                | o outro app                              |
| pacote de feature     | `ui` e pacotes de base | apps e outras features                   |
| `ui`                  | só utilitários         | features e chamadas de API               |
| feature dentro do app | pacotes                | o interior de outra feature do mesmo app |

## Pilha

| Tema                 | Escolha                                      |
| -------------------- | -------------------------------------------- |
| Rotas                | TanStack Router                              |
| Dados do servidor    | TanStack Query, nunca copiados para um store |
| Filtros e paginação  | na URL                                       |
| Estado global do app | Zustand, só quando precisar                  |
| Componentes          | shadcn/ui com Tailwind CSS                   |
| Formulários          | React Hook Form com Zod                      |
| Idiomas              | react-i18next, português e inglês            |
| Editor               | Milkdown (visual)                            |
| Grafo                | React Flow, com posições calculadas pelo ELK |

## Tema

A identidade visual está em [`packages/ui/DESIGN.md`](../packages/ui/DESIGN.md), no formato [DESIGN.md](https://github.com/google-labs-code/design.md): tokens em YAML e regras de uso em texto, pensado para pessoas e agentes de IA. É a fonte da verdade; `theme.css` deve refletir seus tokens. Resumo (decidido em 2026-12-05): brincalhão e limpo (referências gitbybit e Duolingo), **só modo escuro por enquanto** (fundo `#121314`), rosa conduz a ação e verde só comemora, botões com relevo, contorno de 2px, Nunito e JetBrains Mono embutidas.

Cor, fonte, raio de borda, espessura de contorno e sombra vêm **sempre** de variáveis do tema; o mecanismo de claro e escuro continua no código para o modo claro futuro.

Mudanças no DESIGN.md são testadas com páginas estáticas em `packages/ui/playground/`, montadas por um agente que lê só o DESIGN.md: o que ele precisar adivinhar é lacuna do documento. Para abrir: `python -m http.server 6100 --directory packages/ui/playground`.

O Storybook do `ui` fica publicado em <https://pitaiya.github.io/twig/>, servido pelo GitHub Pages a partir da branch `gh-pages`, que guarda só o build. Por enquanto a publicação é manual: `pnpm --filter @twig/ui build` e um commit do conteúdo de `packages/ui/storybook-static` (mais um `.nojekyll`) na `gh-pages`. Quando a fundação estiver no `main`, um workflow deve assumir esse passo.

## Padrão de código

- TypeScript `strict`, sem `any`, uma só versão no repo (a que o typescript-eslint suportar oficialmente na montagem).
- ESLint + Prettier.
- Arquivos em `kebab-case`; componentes em `PascalCase`; hooks `useAlgo`; o resto em `camelCase`.
- Exportações nomeadas, sem `export default` (salvo exigência de ferramenta).
- Pacote e feature só são acessados pelo `index.ts`, sem `export *`.
- Entrada externa (formulários, IPC, arquivos locais) é validada com Zod na borda.
- Código e commits em inglês; textos da interface pelos arquivos de tradução.

## Contas e autenticação

- Pessoas entram pelo **Firebase Auth**, com e-mail e senha ou, na web, com o **Google** (janela do próprio Google, carregada só quando a pessoa pede). No desktop o Google fica para depois: o Electron não usa essa janela, e o fluxo teria de passar pelo navegador do sistema.
- Organizações, membros e papéis ficam no **`ms-provider`**, que confere o token do Firebase. Os outros serviços conferem o token e perguntam ao provider o que a pessoa pode fazer.
- Papéis iniciais: dono (convida, instala o observer, mexe em integrações) e membro. Uma pessoa pode estar em várias organizações.
- O token administrativo do `ms-provider` nunca vai para o navegador.
- Web: sessão do SDK do Firebase, com CSP rígida. Desktop: sessão lembrada por **7 dias** sem conexão; com conexão, conferida a cada abertura. Essa trava protege só o que depende da conta: vencida, o desktop continua funcionando com o que é local.
- Há **um só projeto no Firebase e nenhum ambiente**, porque nada está publicado. Separar teste de produção é uma decisão da publicação.
- A configuração web do projeto vem de `.env.local`, na raiz, e vale para os dois apps. Sem ela, o login é um falso de desenvolvimento, anunciado na tela; pela metade, o app recusa abrir. Antes de publicar, um build de release sem configuração precisa falhar.

## APIs

Os apps chamam os serviços diretamente. Os arquivos **OpenAPI ficam no `contracts`**, e o `api-client` é gerado deles com o [Hey API](https://heyapi.dev), em versão fixa.

Como o `contracts` é privado e este repo é público, o cliente é **gerado no build e nunca versionado**. O gerador lê `CONTRACTS_DIR` ou, sem ela, o clone irmão `../contracts`. A CI baixa o `contracts` com o segredo `CONTRACTS_READ_TOKEN`, um token só de leitura do conteúdo daquele repo; PRs vindos de forks não o recebem.

Cada requisição leva o token do Firebase de quem entrou (`idToken` do `feature-auth`). Os endereços vêm de `VITE_PROVIDER_URL`, `VITE_DEBTS_URL` e `VITE_INTEGRATIONS_URL`; sem um deles, a tela que depende do serviço avisa que não está configurada. Nos testes, falsos dos três serviços respondem no lugar deles (`apps/web/testing`), e os de débitos e integrações perguntam ao `ms-provider` falso quem é membro.

| Tela         | Serviço           | Contrato                       |
| ------------ | ----------------- | ------------------------------ |
| organizações | `ms-provider`     | `openapi/ms-provider.yaml`     |
| débitos      | `ms-debt-manager` | `openapi/ms-debt-manager.yaml` |
| integrações  | `ms-integrations` | `openapi/ms-integrations.yaml` |

Os contratos de débitos e integrações foram escritos pelo twig (contrato primeiro, decidido em 2026-12-05) e são propostas: o `ms-debt-manager` é de outra pessoa e o `ms-integrations` ainda não tem repositório.

Débitos e integrações são de uma organização, escolhida na URL (`?organization=`); sem ela, ou com uma que não é da pessoa, vale a primeira. Os filtros dos débitos também ficam na URL. Um débito do scan só recebe da pessoa a situação (aberto ou aceito) e o prazo; "resolvido" é do scan. Um débito manual muda inteiro e pode ser apagado. Nas integrações, membros leem e só donos conectam o GitHub e ligam, por repositório, o comentário de PR e o Check Run.

## Desktop

O app lê repos locais e o grafo da organização (do `ms-context-manager`) e **edita apenas o conteúdo** dos documentos locais. Não edita metadados (`service.yaml` e frontmatter), que são assunto do `sdk-writer`; isso pode vir depois. O app não faz commit nem push.

```
processo principal:  escolhe pasta, lê, valida e grava arquivos
        │  IPC tipado, com poucas operações nomeadas
renderer:            recebe documentos e grafo prontos, sem acesso a disco ou Node
```

A validação de `service.yaml` e frontmatter espelha em Zod as regras do `sdk-writer`: o `contracts` é privado e os schemas dele não são copiados para este repo público. Quando houver schemas publicados, eles substituem a cópia.

Salvar relê o arquivo, recusa se ele mudou desde a abertura ou se um bloco da Pitaiya difere do disco, e grava de uma vez (arquivo temporário e renomeação).

O `sandbox` do Electron fica ligado. Markdown de um repo é conteúdo não confiável: nada de HTML executado.

**Grafo da organização** (etapa 8, contrato `openapi/ms-context-manager.yaml`): com a conta e com `VITE_PROVIDER_URL` e `VITE_CONTEXT_URL` configurados, a barra lateral ganha "Grafo de", que escolhe entre esta máquina e uma organização da pessoa (na URL, `?org=`). O grafo vem pronto do servidor, no mesmo formato do leitor local, e usa as mesmas telas. Um documento da organização abre só para leitura, com o repositório e o commit; para editar, abre-se o repositório na máquina. Sair da conta volta para esta máquina. A CSP do desktop libera, além do Firebase, só as origens dessas duas APIs, postas no build.

### Editor

O risco de um editor visual é reescrever o Markdown e sujar o diff do cliente. São requisitos:

- só o texto abaixo do frontmatter muda; o cabeçalho volta byte a byte;
- só os blocos editados são reescritos;
- o que o editor não entende permanece intacto, como bloco de código;
- blocos `<!-- pitaiya:begin id -->` ficam travados;
- há alternância para o modo texto;
- salvar é explícito, e uma mudança no disco desde a abertura é mostrada em vez de sobrescrita;
- um teste de ida e volta com documentos reais exige resultado idêntico.

A preservação por blocos é trabalho nosso. Por isso há um **protótipo antes das telas**.

### Grafo

A visão padrão mostra só serviços e dependências. Selecionar um serviço abre os documentos dele e destaca a vizinhança. Há filtros por criticidade e tipo de relação e busca. Uma referência quebrada aparece como nó apagado.

## Testes e CI

| Camada                 | Ferramenta                                              |
| ---------------------- | ------------------------------------------------------- |
| regras puras           | Vitest                                                  |
| componentes e features | Vitest e Testing Library, com servidores falsos         |
| componentes do `ui`    | Storybook, com checagem de acessibilidade               |
| ponta a ponta          | Playwright, na web e no Electron, nos fluxos essenciais |

O ponta a ponta usa o SDK real do Firebase num build próprio (modo `e2e`), com um projeto inventado e um servidor de identidade falso, que o `feature-auth` expõe em `@twig/feature-auth/testing`. As APIs têm falsos no `@twig/api-client/testing`, usados pela web e pelo desktop. Essas são as únicas entradas de pacote além do `index.ts`, e só testes as importam. Nenhum teste fala com o Google nem com os serviços.

Cada PR exige formatação, lint, tipos, testes com cobertura mínima de 80% nos pacotes e nas pastas `model/`, traduções completas nos dois idiomas, build dos apps e ponta a ponta. Sem comparação de imagens por enquanto.

## Entrega

- Web na Cloudflare, com prévia por PR. Os ambientes e os projetos no Firebase são definidos na publicação.
- Desktop para **Windows e Linux**, por GitHub Releases, com atualização automática. Instaladores só em releases.
- Assinatura de código fica para depois, antes de entregar a clientes. macOS entra junto com a conta de desenvolvedor Apple.

## Ordem de construção

| Etapa                  | Entrega                                                                                                      | Depende de                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ |
| 1. Fundação            | monorepo, configurações e CI; o scaffold vai para `apps/desktop` preservando o histórico; nasce o `apps/web` |                                                        |
| 2. Design system       | `ui` com tema neutro, Storybook e i18n                                                                       | 1                                                      |
| 3. Protótipo do editor | ida e volta de documentos reais                                                                              | 1                                                      |
| 4. Desktop lê          | repos locais, documentos e grafo                                                                             | 2                                                      |
| 5. Desktop edita       | editor com as proteções                                                                                      | 3 e 4                                                  |
| 6. Contas              | Firebase, organizações e convites                                                                            | 2; projeto no Firebase criado pela pessoa dona do repo |
| 7. Web                 | débitos e integrações                                                                                        | 6                                                      |
| 8. Grafo do servidor   | grafo da organização no desktop                                                                              | `ms-context-manager`                                   |

O login fica atrás de uma interface, com o Firebase e uma versão falsa de desenvolvimento.

## A validar na montagem

- electron-builder com pnpm: gerar um instalador logo na etapa 1.
- Versão do TypeScript suportada pelo typescript-eslint.
- Milkdown com preservação por blocos (etapa 3).

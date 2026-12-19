# twig

Monorepo dos frontends da Pitaiya.

| App            | Para quê                                                          |
| -------------- | ----------------------------------------------------------------- |
| `apps/web`     | organizações; integrações e débitos técnicos (telas ainda vazias) |
| `apps/desktop` | grafo de serviços, leitura e edição da documentação (Electron)    |

| Pacote                  | Conteúdo                                                     |
| ----------------------- | ------------------------------------------------------------ |
| `packages/ui`           | componentes e tema, com o Storybook                          |
| `packages/i18n`         | idiomas (português e inglês)                                 |
| `packages/feature-auth` | login, usado pelos dois apps                                 |
| `packages/knowledge`    | leitura de `service.yaml` e documentos, blocos e grafo       |
| `packages/api-client`   | clientes das APIs, gerados no build                          |
| `packages/config`       | TypeScript, ESLint, regras de importação e de nomes de pasta |

A web exige login. No desktop a conta é **opcional**: sem ela, ele trabalha só com os repositórios da máquina.

## Requisitos

Node 24 e o pnpm da versão fixada no `package.json`, entregue pelo Corepack:

```sh
corepack enable
pnpm install
```

## Login

Copie `.env.example` para `.env.local` e preencha com a configuração web de um projeto no Firebase (configurações do projeto, seus apps). No console, ative o provedor de e-mail e senha e crie as pessoas em Authentication: ainda não há tela de cadastro.

Sem `.env.local`, o login é um falso de desenvolvimento, que aceita qualquer e-mail e uma senha de 6 caracteres ou mais e não protege nada.

## APIs

O cliente é gerado a partir dos OpenAPI do repo privado `contracts`, que precisa estar clonado ao lado deste (ou apontado por `CONTRACTS_DIR`). `pnpm check`, os testes e os builds geram sozinhos. Antes de `pnpm dev:web` pelo Vite direto, ou para o editor enxergar os tipos:

```sh
pnpm --filter @twig/api-client generate
```

Cada tela da web fala com um serviço, com o endereço no `.env.local`: organizações com o `ms-provider` (`VITE_PROVIDER_URL`), débitos com o `ms-debt-manager` (`VITE_DEBTS_URL`) e integrações com o `ms-integrations` (`VITE_INTEGRATIONS_URL`). Débitos e integrações também escolhem a organização pelo `ms-provider`. No desktop, com a conta, `VITE_PROVIDER_URL` e `VITE_CONTEXT_URL` (do `ms-context-manager`) mostram o grafo das organizações. Todos pedem um login real do Firebase: o de desenvolvimento não é aceito pelas APIs. Em 2026-12-05 o `ms-debt-manager`, o `ms-integrations` e o `ms-context-manager` ainda não implementam os contratos; essas telas só rodam contra os falsos dos testes (`@twig/api-client/testing`).

## Rodar

```sh
pnpm dev:web       # web em http://localhost:5173
pnpm dev:desktop   # app desktop
pnpm --filter @twig/ui storybook
```

No desktop, "Abrir repositório" recebe a pasta de um repo que tenha `service.yaml`. Os documentos vêm de `docs/` (ou de `context.docs_dir`) e precisam de frontmatter. O app altera só o texto abaixo do frontmatter e não faz commit.

## Conferir

```sh
pnpm check   # formatação, lint, traduções, tipos, testes com cobertura e builds
pnpm e2e     # ponta a ponta na web e no Electron (compila antes)
```

O ponta a ponta compila no modo `e2e`, que ignora o `.env.local` e fala com um servidor de identidade falso.

O ponta a ponta da web usa o Chromium do Playwright (`pnpm --filter @twig/web exec playwright install chromium`). Para usar um navegador já instalado, defina `TWIG_BROWSER_CHANNEL` (por exemplo, `msedge`).

Variáveis opcionais dos testes:

| Variável              | Efeito                                                                              |
| --------------------- | ----------------------------------------------------------------------------------- |
| `TWIG_ROUNDTRIP_DIRS` | o teste do editor também abre e edita os documentos dessas pastas (sem gravar nada) |
| `TWIG_APP_PATH`       | o ponta a ponta do desktop usa um executável empacotado com `package:e2e`           |
| `TWIG_SCREENSHOTS`    | pasta onde o ponta a ponta do desktop deixa capturas de tela                        |

## Empacotar o desktop

```sh
pnpm --filter @twig/desktop dist:win
pnpm --filter @twig/desktop dist:linux
```

Os instaladores saem em `apps/desktop/release`. Ainda não há assinatura de código nem publicação automática.

## Documentação

- [Arquitetura e ordem de construção](docs/architecture.md)
- [Handoff](handoff/README.md)

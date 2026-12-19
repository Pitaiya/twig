# Handoff do twig

## Escopo

Monorepo dos frontends da Pitaiya: o app web (integrações, configurações e débitos técnicos) e o app desktop (grafo de serviços e documentação).

## Decisões

O desenho completo está em [docs/architecture.md](../docs/architecture.md). O essencial:

- pnpm + Turborepo; nada publicado no npm.
- Feature nasce no app e vira pacote no segundo uso.
- React, Vite, TanStack Router e Query, shadcn/ui, Tailwind, i18n em português e inglês.
- A web exige login; no desktop a conta é opcional e sem ela tudo é local. Login com Firebase (e-mail e senha; Google só na web); organizações e papéis no `ms-provider`.
- APIs descritas em OpenAPI no `contracts`.
- O desktop edita só o conteúdo dos documentos, nunca metadados.

## Estado

Etapas 1 a 5 da ordem de construção prontas: monorepo, design system, desktop lendo repositórios e editando o conteúdo dos documentos. A etapa 6 também: login com Firebase, e na web as organizações, os membros e os convites, sobre o `ms-provider`. A etapa 7 está feita **contra contratos**: as telas de débitos e de integrações seguem os OpenAPI propostos no `contracts` (`ms-debt-manager.yaml` e `ms-integrations.yaml`), testadas com falsos, mas nenhum dos dois serviços implementa a API ainda. Nada foi publicado.

A etapa 8 também, **contra contrato**: com a conta, o desktop escolhe entre o grafo da máquina e o de uma organização, montado pelo `ms-context-manager` (`openapi/ms-context-manager.yaml`), e abre os documentos dela só para leitura. O serviço ainda é um esqueleto. Todas as etapas da ordem de construção estão feitas; o que segue é publicar e ligar os serviços reais. Há um só projeto no Firebase, sem ambiente.

Antes de a CI passar no GitHub: os quatro OpenAPI precisam estar na branch principal do `contracts` e o segredo `CONTRACTS_READ_TOKEN` precisa existir neste repo.

Os contratos de débitos, integrações e contexto precisam ser revistos por quem implementa cada serviço; uma mudança neles muda as telas. Os falsos das APIs ficam em `@twig/api-client/testing`.

Pendente para a publicação: fazer o build de release falhar sem a configuração do Firebase, decidir se o cadastro fica aberto no projeto, separar teste de produção, CSP da web (que precisa liberar o endereço do `ms-provider`), fluxo de release com atualização automática e assinatura de código.

## Onde começar

[README.md](../README.md) para rodar e conferir; [docs/architecture.md](../docs/architecture.md), seção "Ordem de construção".

## Cuidados

- Não copiar documentos nem schemas de repositórios privados para este repo.
- Testes nunca falam com o Firebase de verdade. Os do `feature-auth` precisam do build de navegador do SDK (veja o `vitest.config.ts` dele); o de Node vai à rede.
- O editor tem testes de ida e volta: mudanças em `packages/knowledge` ou em `features/editor` precisam mantê-los. Para conferir documentos reais, use `TWIG_ROUNDTRIP_DIRS`.
- Depois de instalar dependências, o `pnpm-workspace.yaml` não deve ganhar `minimumReleaseAgeExclude`.

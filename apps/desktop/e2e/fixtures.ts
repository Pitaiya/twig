const manifest = (id: string, extra: string) =>
  `schema_version: 1\nid: ${id}\nkind: service\nstack: [go]\n${extra}`

export const overview = `---
schema_version: 1
id: overview
type: service
title: Visão do pagamento
service: payments
links:
  affects: [checkout]
---

# Visão do pagamento

## Como funciona

* Cobra o cartão.
* Registra a transação.

| Sinal | Limite |
| ----- | -----: |
| p99   |    800 |

<!-- pitaiya:begin summary -->

Resumo gerado.

<!-- pitaiya:end summary -->

Fim do documento.
`

export const repositories: Record<string, string> = {
  'payments/service.yaml': manifest(
    'payments',
    'dependencies: [ledger, checkout]\ncriticality: critical\n'
  ),
  'payments/docs/overview.md': overview,
  'checkout/service.yaml': manifest('checkout', 'dependencies: []\ncriticality: high\n')
}

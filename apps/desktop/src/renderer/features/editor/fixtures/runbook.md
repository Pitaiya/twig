---
schema_version: 1
id: api-latency
type: runbook
title: 'API latency' # a comment that must survive
service: payments
alerts: [HighLatency]
---

# API latency

Right below the title, with _emphasis_, **strong** and `code`.

## Checks

- Look at the [dashboard](https://example.com/d 'Latency').
- Compare with yesterday:
  - p50
  - p99

1. First
2. Second

- [ ] page the owner
- [x] open an incident

| Signal | Limit |
| ------ | ----: |
| p99    |   800 |
| errors |    1% |

```bash title="restart"
kubectl rollout restart deploy/payments
```

    curl -s localhost:8080/health

> Never restart during a **migration**.

Soft
wrapped line, then a hard  
break and ~~old~~ text with snake_case_name and 2*3.

<details>
<summary>Raw HTML</summary>
</details>

<!-- pitaiya:begin summary -->

This part is generated.

<!-- pitaiya:end summary -->

See [the guide][guide] and a note[^1].

[guide]: https://example.com/guide

[^1]: A footnote.

---

Last paragraph.

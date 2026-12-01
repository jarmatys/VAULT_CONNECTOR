---
change_id: owner-connects-observability
title: "Logs, traces and operator alerts reach the product's own stack"
status: backlog
roadmap_item: VL-7
branch: null
created: 2026-12-01
updated: 2026-12-01
archived_at: null
---

## Intent
`OTEL_EXPORTER_OTLP_ENDPOINT` and `OTEL_EXPORTER_OTLP_HEADERS` point at the product's own observability stack, the contact point `VaultConnector operator` exists, `npm run grafana:alerts -- --commit` applied `grafana/alert-rules.json`, and `ALERTS_MAIL_TO` and `ADMIN_EMAILS` are set.

## Context
From the owner queue entry `oq-6caadd6598` (VC-13) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01. The project is paused (owner, 2026-12-01); this entry waits until the owner picks it up.
Why it matters: without it nobody learns that production broke.

Steps for the owner:
1. Create the observability account and put the OTLP endpoint and headers into `production`.
2. Create the contact point `VaultConnector operator`; set `ALERTS_MAIL_TO` and `ADMIN_EMAILS`.
3. After the first release sends logs: `GRAFANA_URL=… GRAFANA_TOKEN=… npm run grafana:alerts`, then `-- --commit`; `npx softure-alerts test`.

References: docs/deployment.md, Owner steps 12; Operator alerts.

## Constraints
- Never commit a secret, an account id, an address or a server IP: values live in GitHub environments and variables.
- No deploy and no paid call without the owner's explicit word.

## Notes
- Mode: owner. When the owner says the step is done, an agent verifies what it can reach (the release's dry run,
  the panel, `/api/health`) and closes the item.

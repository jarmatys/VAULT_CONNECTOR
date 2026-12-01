# Backlog: roadmap later

Entries of `context/foundation/roadmaps/roadmap-later.md`. The project is paused (owner, 2026-12-01); an entry leaves this
folder when the owner picks its item up (`git mv` to `context/changes/<id>/backlog-input.md`, then softure-new).

| ID | Entry | Title | Condition | Kind |
| --- | --- | --- | --- | --- |
| VL-1 | [`owner-buys-product-domain`](owner-buys-product-domain/change.md) | The product's domain is bought and set | the owner picks it up | owner step |
| VL-2 | [`owner-opens-cloudflare-and-neon`](owner-opens-cloudflare-and-neon/change.md) | The hosting accounts and production values exist | after VL-1 | owner step |
| VL-3 | [`owner-enables-search-extensions`](owner-enables-search-extensions/change.md) | Keyword and meaning search work on Neon and Workers AI | after VL-2 | owner step |
| VL-4 | [`owner-sets-up-mail-sending`](owner-sets-up-mail-sending/change.md) | The product sends mail from its own domain | after VL-1 | owner step |
| VL-5 | [`owner-creates-sign-in-github-app`](owner-creates-sign-in-github-app/change.md) | Users sign in with GitHub | after VL-1 | owner step |
| VL-6 | [`owner-configures-source-github-app`](owner-configures-source-github-app/change.md) | A GitHub repository can be connected as the vault source | after VL-5 | owner step |
| VL-7 | [`owner-connects-observability`](owner-connects-observability/change.md) | Logs, traces and operator alerts reach the product's own stack | after VL-14 | owner step |
| VL-8 | [`owner-opens-stripe-account`](owner-opens-stripe-account/change.md) | Users can pay for a plan | after VL-1 | owner step |
| VL-9 | [`owner-names-operator`](owner-names-operator/change.md) | The legal pages name the operator | the owner picks it up | owner step |
| VL-10 | [`owner-generates-vault-source-keys`](owner-generates-vault-source-keys/change.md) | Stored source credentials are encrypted with the product's keys | after VL-2 | owner step |
| VL-11 | [`owner-creates-dropbox-app`](owner-creates-dropbox-app/change.md) | A Dropbox folder can be connected as the vault source | after VL-1 | owner step |
| VL-12 | [`owner-sets-plan-limits`](owner-sets-plan-limits/change.md) | Every plan has its real limits | the owner picks it up | owner step |
| VL-13 | [`owner-probes-obsidian-sync`](owner-probes-obsidian-sync/change.md) | The Obsidian Sync source is proven on a real subscription | after VL-10, VL-14 | owner step |
| VL-14 | [`first-hosted-release`](first-hosted-release/change.md) | The hosted instance is live | after VL-1, VL-2, VL-3, VL-4, VL-5, VL-6, VL-8, VL-9, VL-10, VL-11, VL-12 | owner step |
| VL-15 | [`hosted-measuring-run`](hosted-measuring-run/change.md) | The measured goals hold on the hosted instance | after VL-14 | owner step |
| VL-16 | [`claude-directory-submission`](claude-directory-submission/change.md) | The connector is listed in the Claude directory | after VL-14 | owner step |
| VL-17 | [`gitguardian-false-positives`](gitguardian-false-positives/change.md) | GitGuardian stops flagging test fixtures | the owner picks it up | owner step |
| VL-18 | [`self-host-image-on-ghcr`](self-host-image-on-ghcr/change.md) | Self-hosters pull a published image | the owner picks it up | owner step |

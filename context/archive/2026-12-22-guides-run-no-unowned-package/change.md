---
change_id: guides-run-no-unowned-package
title: "The guides run no package whose name anyone could register"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

An operator who copies a command from the guides runs this project's code only.

## Context

Important finding of the sixth review round in issue #94. Two commands named the binary, not its package: without an install, `npx` looks the name up in the public registry, where it is free. One of the commands makes an encryption key.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- The self-hosting files make the key with `openssl`, which needs no install; the other places name the `@softure-ai/` package.
- A test checks every `npx` command of the guides, the compose file and the workflows.
- Two screen names in the in-app docs corrected.

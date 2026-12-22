# Plan: hosted-admin-granted-by-script

## Findings

- `wrangler.jsonc` listed `ADMIN_EMAILS` under `secrets.required`, so a release could not leave it out.
- `@softure-ai/auth` documents both ways and calls the role script the safer one; the application only needed to use it.

## Phases

### Phase 1: no list on the hosted Worker, a role script instead

- Test first: no workflow and no required secret names `ADMIN_EMAILS`, and `package.json` has `grant-role`.
- Remove the name from the four files; add `scripts/grant-role.ts` on auth's `createGrantRoleScript`; rewrite the owner step.
- Done when the test passes and the script grants the role on a migrated Postgres.

## Progress

- [x] Phase 1: the new test failed before the change and passes after it; the script refused an unknown address and granted `admin` to an existing account on Postgres 16; typecheck and lint green.

## Decisions (auto)

- Self-hosting keeps `ADMIN_EMAILS`: removing it would change behaviour for running instances, and the guide already says to register first.

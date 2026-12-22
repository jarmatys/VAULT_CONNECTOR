// The operator's first admin: `npm run grant-role -- --email=<address> --role=admin` shows the account's roles before
// and after and rolls back; with `--commit` it stores the role. It connects with DATABASE_URL, as the app does, and
// refuses an address without an account, so nobody can take the role by registering a known address first.
import { createGrantRoleScript } from "@softure-ai/auth/scripts";
import { runOpsScript } from "@softure-ai/ops/scripts";
import config from "../softure.config.ts";

process.exitCode = await runOpsScript({ script: createGrantRoleScript(config), argv: process.argv.slice(2), config });

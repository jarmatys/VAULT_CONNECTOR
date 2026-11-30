// The app's MCP server, built per request for the token's account (mcp-access's endpoint calls the factory with the
// verified identity) by mcp-access's `createMcpServerFactory`. Its instructions carry the account's own sentence about
// its vault (FR-17), built per request from the identity; the tool list is the same for every account and is measured
// once, so sessions still follow it (`toolListVersion`). Every token reads only: there is no write tool, whatever the
// token says.
import { formatMessage } from "@softure-ai/core";
import type { McpServerIdentity } from "@softure-ai/mcp-access";
import { createMcpServerFactory, type VersionedMcpServerFactory } from "@softure-ai/mcp-access/server";
import { en } from "../messages/en.ts";
import { getVaultDescription } from "./profile/vault-description.ts";
import { UNTRUSTED_CLOSE, UNTRUSTED_OPEN, wrapUntrusted } from "./untrusted.ts";
import { MCP_SERVER_NAME } from "./catalog.ts";
import { registerVaultTools, type VaultReadContext, type VaultReadContextReader } from "./vault-tools.ts";
/** The release before `-tools-` in the served version; a change of a tool changes the rest by itself. */
const RELEASE = "0.1.0";

/** The instructions sent on `initialize`: when and how to use the tools, then the account's sentence as data. */
export function buildInstructions(vaultDescription: string): string {
  const instructions = formatMessage(en.mcp.instructions, { open: UNTRUSTED_OPEN, close: UNTRUSTED_CLOSE });
  return vaultDescription === "" ? instructions : `${instructions}\n\n${en.mcp.descriptionIntro}\n${wrapUntrusted(vaultDescription)}`;
}

export type VaultServerFactory = VersionedMcpServerFactory;

/**
 * The factory for `createMcpRoute`; `getContext` resolves the database, the note store and the panel's address. One
 * request reads its context once: the instructions and the tools share it (keyed by the request's identity object).
 */
export function createVaultServerFactory(getContext: VaultReadContextReader): VaultServerFactory {
  const contexts = new WeakMap<McpServerIdentity, Promise<VaultReadContext>>();
  const contextFor = (identity: McpServerIdentity): Promise<VaultReadContext> => {
    let context = contexts.get(identity);
    if (context === undefined) {
      context = getContext();
      contexts.set(identity, context);
    }
    return context;
  };
  return createVaultFactory({
    serverOptions: async (identity) => ({ instructions: buildInstructions(await getVaultDescription((await contextFor(identity)).db, identity.userId)) }),
    getContext: contextFor,
  });
}

/**
 * The server the agent discovery documents introspect (VC-17): the same tools and instructions as an account's, built
 * without the database. Discovery never calls a tool and has no account, so a tool that is called anyway refuses.
 */
export function createDiscoveryServerFactory(): VaultServerFactory {
  return createVaultFactory({
    serverOptions: { instructions: buildInstructions("") },
    getContext: () => Promise.reject(new Error("createDiscoveryServerFactory: discovery calls no tool")),
  });
}

function createVaultFactory(input: {
  readonly serverOptions: Parameters<typeof createMcpServerFactory>[0]["serverOptions"];
  readonly getContext: (identity: McpServerIdentity) => Promise<VaultReadContext>;
}): VaultServerFactory {
  return createMcpServerFactory({
    name: MCP_SERVER_NAME,
    title: en.mcp.serverTitle,
    release: RELEASE,
    strictToolInput: true,
    ...(input.serverOptions === undefined ? {} : { serverOptions: input.serverOptions }),
    registerTools: (server, identity) => {
      registerVaultTools(server, { userId: identity.userId, getContext: () => input.getContext(identity) });
    },
  });
}

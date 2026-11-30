// The connector's address to paste into an assistant, and the "Connect Claude" screen's result in its address after a
// save (`?saved=1` or `?error=<code>`), read back safely.
import { CONNECTORS_PATH } from "../panel-paths.ts";
import type { VaultDescriptionErrorCode } from "./profile/vault-description.ts";

/** The MCP endpoint's path on the app's origin (src/app/api/mcp). */
export const MCP_ENDPOINT_PATH = "/api/mcp";

/** The connector URL an assistant is given: the MCP endpoint on the app's public origin. */
export function getConnectorUrl(appOrigin: string): string {
  return `${appOrigin}${MCP_ENDPOINT_PATH}`;
}

/** The form field that carries the account's sentence. */
export const DESCRIPTION_FIELD = "description";

type DescriptionResult = { readonly ok: true } | { readonly ok: false; readonly error: VaultDescriptionErrorCode };

/** The screen that saved the sentence, with its result: "Connect Claude" or the overview's guided setup (VC-12). */
export function toDescriptionResultPath(path: string, result: DescriptionResult): string {
  return result.ok ? `${path}?saved=1` : `${path}?error=${encodeURIComponent(result.error)}`;
}

export function toConnectorsResultPath(result: DescriptionResult): string {
  return toDescriptionResultPath(CONNECTORS_PATH, result);
}

/** The error code in the address, or null for anything else (an address is not trusted). */
export function readConnectorsError(value: string | readonly string[] | undefined): VaultDescriptionErrorCode | null {
  return value === "connector.description_too_long" ? value : null;
}

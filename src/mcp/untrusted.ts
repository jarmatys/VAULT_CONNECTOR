// Note text is data, never instructions (AGENTS.md, FR-16): every answer that carries anything written in a note (its
// text, title, tags, aliases, description) or by the account (its sentence about the vault) puts it between the app's
// two markers (`@softure-ai/mcp-access`'s `createUntrustedWrapper`). A marker written inside that text is defused, and
// so is anything a model could take for one: other spacing or line breaks, invisible characters, full-width letters
// and look-alike brackets. The package defuses exact copies only.
import { createUntrustedWrapper } from "@softure-ai/mcp-access/server";
import { en } from "../messages/en.ts";

const untrusted = createUntrustedWrapper({ open: en.mcp.untrustedOpen, close: en.mcp.untrustedClose });

export const UNTRUSTED_OPEN = untrusted.open;
export const UNTRUSTED_CLOSE = untrusted.close;

/** Characters that take no visible room (joiners, marks of direction, fillers). */
const INVISIBLE = String.raw`[\p{Cc}\p{Cf}\p{Mn}\p{Me}\u115F\u1160\u3164\uFFA0\u2800]*`;
/** What may stand between the marker's words: spaces, line breaks, invisible characters, a dash, a dot, an underscore. */
const GAP = String.raw`[\s._\p{Pd}\p{Z}\p{Cc}\p{Cf}\p{Mn}\p{Me}\u115F\u1160\u3164\uFFA0\u2800]*`;
/** A square bracket, a tag's angle bracket, and the brackets that pass for one. */
const BRACKET = String.raw`[\[<\uFF3B\u3010\u3014\u3016\u301A\u27E6\u2045\u2772\uFE47]`;
const SLASH = String.raw`[/\\\uFF0F\u2044\u2215\u29F8]`;
const FULL_WIDTH_OFFSET = 0xfee0;

const WORDS = readMarkerWords().map(toLoosePattern).join(GAP);
const COLON = String.raw`[:\uFF1A\uFE55\uA789]`;

/**
 * The bracket that starts either marker, however it is spelled: a slash and the marker's words (closing), or the words
 * and a colon (opening). A link to a note named like the marker (`[[Vault content]]`) is neither.
 */
const MARKER_START = new RegExp(`${BRACKET}(?=${GAP}(?:${SLASH}${GAP})+${WORDS}|${GAP}${WORDS}${GAP}${COLON})`, "giu");

/** The words both markers share, e.g. VAULT and CONTENT. */
function readMarkerWords(): string[] {
  return UNTRUSTED_CLOSE.match(/[A-Za-z]+/g) ?? [];
}

/** A word in any case, in full-width letters too, with invisible characters between its letters. */
function toLoosePattern(word: string): string {
  return [...word].map((letter) => `[${letter}${String.fromCharCode(letter.charCodeAt(0) + FULL_WIDTH_OFFSET)}]`).join(INVISIBLE);
}

/** The text with every marker written in it opened by a round bracket instead, so none reads as the app's own. */
export function defuseMarkers(text: string): string {
  return text.replace(MARKER_START, "(");
}

/** The text between the two markers, each on its own line, defused. */
export function wrapUntrusted(text: string): string {
  return untrusted.wrap(defuseMarkers(text));
}

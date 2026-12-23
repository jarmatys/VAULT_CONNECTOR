// Note content at rest: every account gets its own keys, derived with HKDF-SHA256 from the instance's key secret
// (`VAULT_STORAGE_KEY_SECRET`) and the account id, so a copy, a table-of-contents field or a passage is readable only by
// this app with that secret, and only as the account it belongs to. Bytes and text are sealed with AES-256-GCM, the
// additional data naming the account and the place the value is stored, so a value copied to another row does not open.
// Keyword search runs on keyed tokens of the words' prefixes instead of the words (see `toSearchTokens`).
import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";
import { foldWords } from "@softure-ai/core";

/** The sealed formats' version: a later format writes another one and leaves these readable. */
const BYTES_HEADER = new Uint8Array([0x56, 0x43, 0x45, 0x31]); // "VCE1"
const TEXT_PREFIX = "vce1.";
const IV_BYTES = 12;
const TAG_BYTES = 16;
const KEY_BYTES = 32;
const HKDF_SALT = "vaultconnector/content/v1";

/** A token is this many letters (5 bytes of the HMAC, 40 bits): plain letters, so Postgres keeps it as one word. */
const TOKEN_BYTES = 5;
const TOKEN_LETTERS = "bcdfghjklmnpqrst";
/** Prefixes of a word that become tokens: the keyword query matches prefixes of two to five letters. */
const MIN_PREFIX_LETTERS = 2;
const MAX_PREFIX_LETTERS = 5;

export interface AccountCipher {
  /** The account's copy of a note, sealed for its path. */
  sealNote(path: string, bytes: Uint8Array): Uint8Array;
  /** The note's bytes, or null when the value was not sealed for this account and path by this key secret. */
  openNote(path: string, sealed: Uint8Array): Uint8Array | null;
  /** A text value sealed for one field of one row (`field` names both, e.g. `notes/title/<path>`). */
  sealText(field: string, text: string): string;
  /** The text, or null when it was not sealed for this account and field. */
  openText(field: string, sealed: string): string | null;
  /** The keyed tokens a text is found by: every word's prefixes of two to five letters, in word order. */
  toSearchTokens(text: string): string[];
  /** The token a query prefix (two to five folded letters) is matched by. */
  toQueryToken(prefix: string): string;
}

export function createAccountCipher(keySecret: string, userId: string): AccountCipher {
  const sealKey = deriveKey(keySecret, `seal:${userId}`);
  const tokenKey = deriveKey(keySecret, `token:${userId}`);
  const toToken = (prefix: string) => encodeToken(createHmac("sha256", tokenKey).update(prefix, "utf8").digest().subarray(0, TOKEN_BYTES));
  return {
    sealNote: (path, bytes) => concat(BYTES_HEADER, seal(sealKey, bytes, `${userId}/notes/${path}`)),
    openNote(path, sealed) {
      if (!startsWith(sealed, BYTES_HEADER)) return null;
      return open(sealKey, sealed.subarray(BYTES_HEADER.length), `${userId}/notes/${path}`);
    },
    sealText: (field, text) => `${TEXT_PREFIX}${Buffer.from(seal(sealKey, new TextEncoder().encode(text), `${userId}/${field}`)).toString("base64url")}`,
    openText(field, sealed) {
      if (!sealed.startsWith(TEXT_PREFIX)) return null;
      const opened = open(sealKey, Buffer.from(sealed.slice(TEXT_PREFIX.length), "base64url"), `${userId}/${field}`);
      return opened === null ? null : new TextDecoder("utf-8", { fatal: false }).decode(opened);
    },
    toSearchTokens(text) {
      const tokens: string[] = [];
      for (const word of foldWords(text).split(" ")) {
        const letters = [...word];
        for (let length = MIN_PREFIX_LETTERS; length <= Math.min(MAX_PREFIX_LETTERS, letters.length); length += 1) {
          tokens.push(toToken(letters.slice(0, length).join("")));
        }
      }
      return tokens;
    },
    toQueryToken: toToken,
  };
}

/** HKDF-SHA256 (RFC 5869) with one output block: extract with the fixed salt, expand with `info`. */
function deriveKey(keySecret: string, info: string): Buffer {
  const pseudoRandomKey = createHmac("sha256", HKDF_SALT).update(keySecret, "utf8").digest();
  return createHmac("sha256", pseudoRandomKey).update(`${info}\u0001`, "utf8").digest().subarray(0, KEY_BYTES);
}

/** `iv || ciphertext || tag`. */
function seal(key: Buffer, plaintext: Uint8Array, context: string): Uint8Array {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", key, iv, { authTagLength: TAG_BYTES });
  cipher.setAAD(Buffer.from(context, "utf8"));
  return Buffer.concat([iv, cipher.update(plaintext), cipher.final(), cipher.getAuthTag()]);
}

function open(key: Buffer, sealed: Uint8Array, context: string): Uint8Array | null {
  if (sealed.length < IV_BYTES + TAG_BYTES) return null;
  const body = Buffer.from(sealed.buffer, sealed.byteOffset, sealed.byteLength);
  try {
    const decipher = createDecipheriv("aes-256-gcm", key, body.subarray(0, IV_BYTES), { authTagLength: TAG_BYTES });
    decipher.setAAD(Buffer.from(context, "utf8"));
    decipher.setAuthTag(body.subarray(body.length - TAG_BYTES));
    return new Uint8Array(Buffer.concat([decipher.update(body.subarray(IV_BYTES, body.length - TAG_BYTES)), decipher.final()]));
  } catch {
    // A wrong tag: another account, another place, another key secret or a changed byte. Nothing in it is worth logging.
    return null;
  }
}

function encodeToken(bytes: Uint8Array): string {
  let token = "";
  for (const byte of bytes) token += `${TOKEN_LETTERS[byte >> 4] ?? ""}${TOKEN_LETTERS[byte & 0x0f] ?? ""}`;
  return token;
}

function concat(left: Uint8Array, right: Uint8Array): Uint8Array {
  const joined = new Uint8Array(left.length + right.length);
  joined.set(left, 0);
  joined.set(right, left.length);
  return joined;
}

function startsWith(bytes: Uint8Array, prefix: Uint8Array): boolean {
  return bytes.length >= prefix.length && prefix.every((byte, index) => bytes[index] === byte);
}

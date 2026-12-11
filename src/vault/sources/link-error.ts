// How a source screen reads the link's error back from its URL (`?error=<code>`): only one of the link's own codes
// counts, anything else is ignored, so a crafted link cannot put text on the screen.

/** A reader that answers the value when it is one of `codes`, else null. */
export function createLinkErrorReader<Code extends string>(codes: readonly Code[]): (value: unknown) => Code | null {
  const known: ReadonlySet<string> = new Set(codes);
  return (value) => (typeof value === "string" && known.has(value) ? (value as Code) : null);
}

// A Markdown heading line (`## Title ##`), read in one pass whatever the line holds: note text can be hostile, and a
// pattern that trims both ends by itself retries every run of spaces in a long line.
export interface Heading {
  readonly level: number;
  /** The title without the closing `#`s and the spaces around it; never empty. */
  readonly title: string;
}

const HEADING_START = /^(#{1,6})\s+(\S.*)$/;

export function readHeading(line: string): Heading | null {
  const match = HEADING_START.exec(line);
  if (match?.[1] === undefined || match[2] === undefined) return null;
  const text = match[2].trimEnd();
  let end = text.length;
  while (end > 0 && text[end - 1] === "#") end -= 1;
  const title = text.slice(0, end).trimEnd();
  return title === "" ? null : { level: match[1].length, title };
}

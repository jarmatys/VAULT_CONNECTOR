// A note's bytes as the text the database can hold: UTF-8, without the NUL character, which Postgres refuses in any
// text value (a UTF-16 file read as UTF-8 is full of them). The stored copy keeps the note's own bytes.
export function decodeNoteText(bytes: Uint8Array): string {
  return new TextDecoder("utf-8").decode(bytes).replaceAll("\u0000", "");
}

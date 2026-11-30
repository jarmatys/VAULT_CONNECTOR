// Small readers for values as the database driver hands them back, shared by the vault's stores.

/** A timestamp column as a Date: node-postgres parses it, PGlite and some drivers hand back the text. */
export function toDate(value: string | Date): Date {
  return value instanceof Date ? value : new Date(value);
}

// The model an account's index is read against on the panel's screens: this instance's embedding model, or the
// keyword-only marker when the instance turns no passage into vectors.
import type { EmbeddingSettings } from "../vault/index/embedding-settings.ts";
import { KEYWORD_ONLY_MODEL } from "../vault/index/index-step.ts";

export function getIndexModel(settings: EmbeddingSettings): string {
  return settings.kind === "none" ? KEYWORD_ONLY_MODEL : settings.model;
}

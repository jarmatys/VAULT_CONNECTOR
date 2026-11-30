import type { WorkersAiBinding } from "@softure-ai/llm";
import { describe, expect, it } from "vitest";
import { KEYWORD_ONLY_MODEL } from "../vault/index/index-step.ts";
import { getIndexModel } from "./index-model.ts";

describe("getIndexModel", () => {
  it("reads a keyword-only index when the instance has no embedding model", () => {
    expect(getIndexModel({ kind: "none" })).toBe(KEYWORD_ONLY_MODEL);
  });

  it("reads the index of the configured OpenAI-compatible model", () => {
    expect(getIndexModel({ kind: "openai-compatible", baseUrl: "https://api.example/v1", model: "multilingual-e5-large", apiKey: undefined })).toBe(
      "multilingual-e5-large",
    );
  });

  it("reads the index of the Workers AI model", () => {
    // The binding is never called here; only the settings' model is read.
    const binding = {} as WorkersAiBinding;
    expect(getIndexModel({ kind: "workers-ai", binding, model: "@cf/baai/bge-m3" })).toBe("@cf/baai/bge-m3");
  });
});

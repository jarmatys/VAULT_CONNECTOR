import { describe, expect, it } from "vitest";
import { getConnectorUrl, MCP_ENDPOINT_PATH } from "./connector-paths.ts";

describe("getConnectorUrl", () => {
  it("puts the MCP endpoint on the app's origin", () => {
    expect(getConnectorUrl("https://vault.example")).toBe("https://vault.example/api/mcp");
    expect(MCP_ENDPOINT_PATH).toBe("/api/mcp");
  });
});

// Resend and GitHub refuse a request without a User-Agent, and the Workers runtime sends none by itself.
import { afterEach, describe, expect, it, vi } from "vitest";
import { createIdentifiedFetch, withUserAgent } from "./identified-fetch.ts";
import { createMailProvider } from "./mail-provider.ts";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("naming the product in outgoing requests", () => {
  it("adds a user agent and keeps the request's own headers and options", () => {
    const init = withUserAgent({ method: "POST", headers: { accept: "text/plain" } });
    expect([init.method, new Headers(init.headers).get("accept"), new Headers(init.headers).get("user-agent")]).toEqual(["POST", "text/plain", "VaultConnector"]);
  });

  it("keeps a user agent the request already names", async () => {
    let sent: string | null = null;
    const identified = createIdentifiedFetch((_input, init) => {
      sent = new Headers(init.headers).get("user-agent");
      return Promise.resolve(new Response());
    });
    await identified("https://api.example.com/", { headers: { "user-agent": "another-client" } });
    expect(sent).toBe("another-client");
  });

  it("sends mail through Resend with a user agent", async () => {
    vi.stubEnv("RESEND_API_KEY", "fictional-mail-key");
    const send = vi.fn<typeof fetch>(() => Promise.resolve(Response.json({ id: "mail-1" })));
    vi.stubGlobal("fetch", send);
    const message = { from: "a@example.com", to: "b@example.com", subject: "Hello", text: "Hello", html: null, replyTo: null, headers: {}, idempotencyKey: null };
    const outcome = await createMailProvider({ kind: "resend" }).send(message, { signal: AbortSignal.timeout(1_000) });
    expect(outcome).toEqual({ status: "sent", id: "mail-1" });
    const headers = new Headers(send.mock.calls[0]?.[1]?.headers);
    expect([headers.get("user-agent"), headers.get("authorization")]).toEqual(["VaultConnector", "Bearer fictional-mail-key"]);
  });
});

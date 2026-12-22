// How mail leaves the app: Resend once its key is set; until then the test provider, which never sends a real mail.
import { resend, type MailProvider } from "@softure-ai/mailing";
import { fakeMailProvider } from "@softure-ai/mailing/testing";
import type { MailTransport } from "../settings.ts";
import { withUserAgent } from "./identified-fetch.ts";

export function createMailProvider(transport: MailTransport): MailProvider {
  if (transport.kind === "outbox") return fakeMailProvider({ outboxFile: transport.outboxFile, outboxUrl: transport.outboxUrl });
  return resend({ fetch: (input, init) => fetch(input, withUserAgent(init)) });
}

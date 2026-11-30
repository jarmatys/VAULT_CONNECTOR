// The vault source screen's cards rendered on the server: a connect card per kind (configured or not, a form or a
// link), and the source's status card with each sentence built from one dictionary template.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { en } from "../../messages/en.ts";
import { SourceConnectCard, SourceStatusCard } from "./SourceCards.tsx";

async function noAction(): Promise<void> {}

const CONNECT_COPY = { title: "Example title", body: "Example body.", unconfigured: "Not set up here." };
const STATUS_COPY = { connectedBody: en.s3.connectedBody, disconnectedBody: "The bucket refused our key.", disconnectNote: "Forgets the bucket." };

describe("SourceConnectCard", () => {
  it("links to the kind's form when the instance is configured", () => {
    const html = renderToStaticMarkup(
      <SourceConnectCard
        isConfigured
        copy={CONNECT_COPY}
        action={{ kind: "link", href: "/panel/source/s3", label: "Connect a bucket" }}
        testId="s3-connect-card"
        unconfiguredTestId="s3-unconfigured"
      />,
    );
    expect(html).toContain('data-testid="s3-connect-card"');
    expect(html).toContain("Example body.");
    expect(html).toContain('href="/panel/source/s3"');
    expect(html).toContain("Connect a bucket");
    expect(html).not.toContain("<form");
    expect(html).not.toContain("s3-unconfigured");
  });

  it("submits a form with the action when the kind starts through one", () => {
    const html = renderToStaticMarkup(
      <SourceConnectCard isConfigured copy={CONNECT_COPY} action={{ kind: "form", formAction: noAction, label: "Connect on GitHub" }} unconfiguredTestId="source-unconfigured" />,
    );
    expect(html).toContain('class="grid gap-6"');
    expect(html).toContain('type="submit"');
    expect(html).toContain("Connect on GitHub");
    expect(html).not.toContain("data-testid=\"source-unconfigured\"");
  });

  it("says the instance is not set up and offers no action when it is not configured", () => {
    const html = renderToStaticMarkup(
      <SourceConnectCard isConfigured={false} copy={CONNECT_COPY} action={{ kind: "link", href: "/x", label: "Go" }} unconfiguredTestId="s3-unconfigured" />,
    );
    expect(html).toContain('<p data-testid="s3-unconfigured">Not set up here.</p>');
    expect(html).not.toContain("Example body.");
    expect(html).not.toContain('href="/x"');
  });
});

describe("SourceStatusCard", () => {
  it("names the connected source in one sentence, with the branch sentence after it", () => {
    const html = renderToStaticMarkup(
      <SourceStatusCard status="connected" label="example/vault" branch="main" copy={{ ...STATUS_COPY, connectedBody: en.source.connectedBody }} disconnectAction={noAction} />,
    );
    expect(html).toContain(
      '<p>Your vault is read from <span class="font-mono font-medium" data-testid="source-repository">example/vault</span>. Branch: <span class="font-mono">main</span>.</p>',
    );
    expect(html).toContain('data-status="connected"');
    expect(html).not.toContain("data-kind");
  });

  it("names a connected source without a branch and marks its kind", () => {
    const html = renderToStaticMarkup(<SourceStatusCard status="connected" kind="s3" label="notes-bucket/vault" copy={STATUS_COPY} disconnectAction={noAction} />);
    expect(html).toContain('<p>Your vault is read from <span class="font-mono font-medium" data-testid="source-repository">notes-bucket/vault</span>.</p>');
    expect(html).toContain('data-kind="s3"');
    expect(html).toContain(en.source.connectedTitle);
    expect(html).toContain("Forgets the bucket.");
  });

  it("puts the source's name before why it was disconnected, and shows the kind's action", () => {
    const html = renderToStaticMarkup(
      <SourceStatusCard
        status="disconnected"
        kind="dropbox"
        label="/Vault"
        copy={STATUS_COPY}
        action={<a href="/again">Connect again</a>}
        disconnectAction={noAction}
      />,
    );
    expect(html).toContain('<p><span class="font-mono font-medium" data-testid="source-repository">/Vault</span>: The bucket refused our key.</p>');
    expect(html).toContain('data-status="disconnected"');
    expect(html).toContain(en.source.disconnectedTitle);
    expect(html).toContain('<a href="/again">Connect again</a>');
    expect(html).toContain(en.source.disconnectAction);
  });
});

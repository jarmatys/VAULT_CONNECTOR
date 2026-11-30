// The account's vault source (VC-6): connect one GitHub repository through the product's App, see which one is
// connected, notice when GitHub took the access away, disconnect. Opening the screen re-checks a saved link with
// GitHub (at most once a minute), so an App uninstalled on GitHub shows as disconnected here. VC-20 adds an
// S3-compatible bucket as the second kind: its card links to the form, and a refused key shows as disconnected. VC-21
// adds a Dropbox folder as the third: its card links to the folder form, and a revoked grant shows as disconnected.
// VC-22 adds a vault of the account's sync subscription as the fourth: its card links to the sign-in and pick form, and
// a session the service no longer accepts shows as disconnected.
import { requireUser } from "@softure-ai/auth/next";
import { Button, PageHeader } from "@softure-ai/theme-notion";
import Link from "next/link";
import { RelinkButton, SourceConnectCard, SourceStatusCard } from "../../../../components/panel/SourceCards.tsx";
import { getRequestDatabase } from "../../../../auth/module-context.ts";
import { en } from "../../../../messages/en.ts";
import { checkGithubSource, isSourceCheckDue } from "../../../../vault/sources/github/link.ts";
import { getGithubLinkContext } from "../../../../vault/sources/github/request-context.ts";
import { readDropboxSourceSettings, readHeadlessSyncSourceSettings, readS3SourceSettings } from "../../../../vault/settings.ts";
import { DROPBOX_SOURCE_PATH, HEADLESS_SYNC_SOURCE_PATH, readLinkError, S3_SOURCE_PATH, SOURCE_PATH } from "../../../../vault/sources/source-paths.ts";
import { findSource, getSourceLabel, type StoredSource } from "../../../../vault/sources/store.ts";
import { connectGithubAction, disconnectSourceAction } from "./actions.ts";

export const dynamic = "force-dynamic";

interface SourcePageProps {
  readonly searchParams: Promise<Readonly<Record<string, string | string[] | undefined>>>;
}

export default async function SourcePage({ searchParams }: SourcePageProps) {
  const user = await requireUser({ next: SOURCE_PATH });
  const query = await searchParams;
  const linkError = readLinkError(query.error);
  const isLinked = (query.linked === "1" || query.linked === "s3" || query.linked === "dropbox" || query.linked === "headless-sync") && linkError === null;
  const isS3Configured = readS3SourceSettings(process.env).kind === "configured";
  const isDropboxConfigured = readDropboxSourceSettings(process.env).kind === "configured";
  const isHeadlessSyncConfigured = readHeadlessSyncSourceSettings(process.env).kind === "configured";
  const ctx = await getGithubLinkContext();
  const stored = await findSource(ctx?.db ?? (await getRequestDatabase()), user.id);
  const source =
    stored?.kind === "github" && ctx !== null && isSourceCheckDue(stored, ctx.clock.now()) ? await checkGithubSource(ctx, user.id, stored) : stored;
  const configuredKinds: Readonly<Record<StoredSource["kind"], boolean>> = {
    github: ctx !== null,
    s3: isS3Configured,
    dropbox: isDropboxConfigured,
    "headless-sync": isHeadlessSyncConfigured,
  };

  return (
    <main className="grid gap-8">
      <PageHeader title={en.source.title} description={en.source.lead} />
      {linkError !== null && (
        <p role="alert" className="rounded-lg bg-red-bg px-4 py-3 text-body text-red" data-testid="source-error">
          {en.source.errors[linkError]}
        </p>
      )}
      {isLinked && source?.status === "connected" && (
        <p role="status" className="rounded-lg bg-green-bg px-4 py-3 text-body text-green" data-testid="source-linked">
          {source.kind === "s3" ? en.s3.linked : source.kind === "dropbox" ? en.dropbox.linked : source.kind === "headless-sync" ? en.headlessSync.linked : en.source.linked}
        </p>
      )}
      {source === null && (
        <>
          <SourceConnectCard
            isConfigured={ctx !== null}
            copy={{ title: en.source.connectTitle, body: en.source.connectBody, unconfigured: en.source.unconfigured }}
            action={{ kind: "form", formAction: connectGithubAction, label: en.source.connectAction }}
            unconfiguredTestId="source-unconfigured"
          />
          <SourceConnectCard
            isConfigured={isS3Configured}
            copy={{ title: en.s3.cardTitle, body: en.s3.cardBody, unconfigured: en.s3.unconfigured }}
            action={{ kind: "link", href: S3_SOURCE_PATH, label: en.s3.cardAction }}
            testId="s3-connect-card"
            unconfiguredTestId="s3-unconfigured"
          />
          <SourceConnectCard
            isConfigured={isDropboxConfigured}
            copy={{ title: en.dropbox.cardTitle, body: en.dropbox.cardBody, unconfigured: en.dropbox.unconfigured }}
            action={{ kind: "link", href: DROPBOX_SOURCE_PATH, label: en.dropbox.cardAction }}
            testId="dropbox-connect-card"
            unconfiguredTestId="dropbox-unconfigured"
          />
          <SourceConnectCard
            isConfigured={isHeadlessSyncConfigured}
            copy={{ title: en.headlessSync.cardTitle, body: en.headlessSync.cardBody, unconfigured: en.headlessSync.unconfigured }}
            action={{ kind: "link", href: HEADLESS_SYNC_SOURCE_PATH, label: en.headlessSync.cardAction }}
            testId="sync-connect-card"
            unconfiguredTestId="sync-unconfigured"
          />
        </>
      )}
      {source !== null && <ConnectedSourceCard source={source} isConfigured={configuredKinds[source.kind]} />}
    </main>
  );
}

/** The connected source's card with its kind's words and the action that brings a refused source back. */
function ConnectedSourceCard({ source, isConfigured }: { readonly source: StoredSource; readonly isConfigured: boolean }) {
  const isConnected = source.status === "connected";
  switch (source.kind) {
    case "github":
      return (
        <SourceStatusCard
          status={source.status}
          label={source.repositoryFullName}
          branch={source.defaultBranch}
          disconnectAction={disconnectSourceAction}
          copy={en.source}
          action={
            !isConnected &&
            isConfigured && (
              <form action={connectGithubAction}>
                <Button type="submit" size="lg">
                  {en.source.reconnectAction}
                </Button>
              </form>
            )
          }
        />
      );
    case "s3":
      return (
        <SourceStatusCard
          status={source.status}
          kind="s3"
          label={getSourceLabel(source)}
          disconnectAction={disconnectSourceAction}
          copy={en.s3}
          action={
            isConfigured && (
              <Button asChild variant={isConnected ? "outline" : "default"} size="lg">
                <Link href={S3_SOURCE_PATH}>{en.s3.changeKeys}</Link>
              </Button>
            )
          }
        />
      );
    case "dropbox":
      return (
        <SourceStatusCard
          status={source.status}
          kind="dropbox"
          label={getSourceLabel(source)}
          disconnectAction={disconnectSourceAction}
          copy={en.dropbox}
          action={isConfigured && !isConnected && <RelinkButton href={DROPBOX_SOURCE_PATH} label={en.dropbox.relink} />}
        />
      );
    case "headless-sync":
      return (
        <SourceStatusCard
          status={source.status}
          kind="headless-sync"
          label={getSourceLabel(source)}
          disconnectAction={disconnectSourceAction}
          copy={en.headlessSync}
          action={isConfigured && !isConnected && <RelinkButton href={HEADLESS_SYNC_SOURCE_PATH} label={en.headlessSync.relink} />}
        />
      );
  }
}


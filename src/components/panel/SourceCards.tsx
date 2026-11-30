// The vault source screen's cards: one per source kind offered to an account with no source yet, and the card of the
// account's source, connected or refused. The page picks each kind's words and actions; the cards only lay them out.
import { Button, Card, CardContent, CardFooter, CardHeader, CardTitle, Status } from "@softure-ai/theme-notion";
import { CircleCheckIcon, CircleXIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { formatRichMessage } from "../../lib/format-rich-message.tsx";
import { en } from "../../messages/en.ts";
import type { SourceStatus, StoredSource } from "../../vault/sources/store.ts";

/** The words of one source kind's connect card. */
export interface SourceConnectCopy {
  readonly title: string;
  readonly body: string;
  readonly unconfigured: string;
}

/** How a connect card starts the link: a server action (GitHub's App install) or a link to the kind's form. */
export type SourceConnectAction =
  | { readonly kind: "form"; readonly formAction: () => Promise<void>; readonly label: string }
  | { readonly kind: "link"; readonly href: string; readonly label: string };

interface SourceConnectCardProps {
  readonly isConfigured: boolean;
  readonly copy: SourceConnectCopy;
  readonly action: SourceConnectAction;
  readonly testId?: string;
  readonly unconfiguredTestId: string;
}

/** One source kind offered to an account with no source yet, or why this instance cannot offer it. */
export function SourceConnectCard({ isConfigured, copy, action, testId, unconfiguredTestId }: SourceConnectCardProps) {
  return (
    <Card data-testid={testId}>
      <CardHeader>
        <CardTitle className="text-heading-3">{copy.title}</CardTitle>
      </CardHeader>
      {!isConfigured ? (
        <CardContent className="text-body text-muted-foreground">
          <p data-testid={unconfiguredTestId}>{copy.unconfigured}</p>
        </CardContent>
      ) : action.kind === "form" ? (
        <form action={action.formAction} className="grid gap-6">
          <CardContent className="text-body">
            <p>{copy.body}</p>
          </CardContent>
          <CardFooter>
            <Button type="submit" size="lg">
              {action.label}
            </Button>
          </CardFooter>
        </form>
      ) : (
        <>
          <CardContent className="text-body">
            <p>{copy.body}</p>
          </CardContent>
          <CardFooter>
            <Button asChild variant="outline" size="lg">
              <Link href={action.href}>{action.label}</Link>
            </Button>
          </CardFooter>
        </>
      )}
    </Card>
  );
}

export function RelinkButton({ href, label }: { readonly href: string; readonly label: string }) {
  return (
    <Button asChild size="lg">
      <Link href={href}>{label}</Link>
    </Button>
  );
}

/** The words of one source kind's status card; `connectedBody` takes `{source}`. */
export interface SourceStatusCopy {
  readonly connectedBody: string;
  readonly disconnectedBody: string;
  readonly disconnectNote: string;
}

interface SourceStatusCardProps {
  readonly status: SourceStatus;
  /** The `data-kind` of the card; GitHub, the first kind, has none. */
  readonly kind?: Exclude<StoredSource["kind"], "github">;
  readonly label: string;
  /** The branch read, for a kind that has one. */
  readonly branch?: string;
  readonly copy: SourceStatusCopy;
  /** What brings the source back or changes it, shown before the disconnect button. */
  readonly action?: ReactNode;
  /** The server action that forgets the source. */
  readonly disconnectAction: () => Promise<void>;
}

/** The account's source: connected or refused, its name, the kind's action and the disconnect button. */
export function SourceStatusCard({ status, kind, label, branch, copy, action, disconnectAction }: SourceStatusCardProps) {
  const isConnected = status === "connected";
  const name = (
    <span className="font-mono font-medium" data-testid="source-repository">
      {label}
    </span>
  );
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2 text-heading-3">
          {isConnected ? (
            <Status color="green" icon={CircleCheckIcon}>
              {en.source.connectedTitle}
            </Status>
          ) : (
            <Status color="red" icon={CircleXIcon}>
              {en.source.disconnectedTitle}
            </Status>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 text-body" data-testid="source-card" data-status={status} data-kind={kind}>
        {isConnected ? (
          <p>
            {formatRichMessage(copy.connectedBody, { source: name })}
            {branch !== undefined && (
              <>
                {" "}
                {formatRichMessage(en.source.branchLine, { branch: <span className="font-mono">{branch}</span> })}
              </>
            )}
          </p>
        ) : (
          <p>{formatRichMessage(en.source.disconnectedLine, { source: name, reason: copy.disconnectedBody })}</p>
        )}
        <div className="flex flex-wrap gap-2">
          {action}
          <form action={disconnectAction}>
            <Button type="submit" variant="outline" size="lg">
              {en.source.disconnectAction}
            </Button>
          </form>
        </div>
        <p className="text-small text-muted-foreground">{copy.disconnectNote}</p>
      </CardContent>
    </Card>
  );
}

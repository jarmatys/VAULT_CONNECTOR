// A message template whose `{name}` placeholders take React nodes, so a sentence that wraps a value in markup (a
// monospace repository name, a link) stays one template in the dictionary instead of fragments joined in the page.
import { Fragment, type ReactNode } from "react";

const PLACEHOLDER = /\{(\w+)\}/g;

/** The template with every `{name}` replaced by its node; a placeholder without a value stays as written. */
export function formatRichMessage(template: string, params: Readonly<Record<string, ReactNode>>): ReactNode {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of template.matchAll(PLACEHOLDER)) {
    const [placeholder, name] = match;
    if (match.index > last) parts.push(template.slice(last, match.index));
    parts.push(name !== undefined && name in params ? <Fragment key={parts.length}>{params[name]}</Fragment> : placeholder);
    last = match.index + placeholder.length;
  }
  if (last < template.length) parts.push(template.slice(last));
  return <>{parts}</>;
}

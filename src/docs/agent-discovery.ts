// The names agents read about the connector (VC-17, FR-21): the agent-ready module's identity, and the docs' entries in
// sitemap.xml. Plain values, so softure.config.ts stays light.
import { en } from "../messages/en.ts";
import { DOCS_PATH, PUBLISHED_DOC_SLUGS } from "./docs-content.ts";

/** The server card's reverse-DNS name; the source code's GitHub namespace, since the product's domain is not set yet. */
export const AGENT_READY_NAME = "io.github.jarmatys/vaultconnector";

export const AGENT_READY_DESCRIPTION = en.meta.agentDescription;

export const AGENT_READY_PROVIDER = "VaultConnector";

/** The public health check, listed as the API catalog's `status`. */
export const HEALTH_PATH = "/api/health";

/** The docs in sitemap.xml: the home, then every page. */
export const DOCS_SITEMAP_ENTRIES = [
  { path: DOCS_PATH, priority: 0.6 },
  ...PUBLISHED_DOC_SLUGS.map((slug) => ({ path: `${DOCS_PATH}/${slug}`, priority: 0.5 })),
];

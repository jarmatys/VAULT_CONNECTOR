import { describe, expect, it } from "vitest";
import { parseListObjectsPage } from "./s3-listing.ts";

const OBJECT = "<Contents><Key>a &amp; b.md</Key><ETag>&quot;e1&quot;</ETag><Size>3</Size></Contents>";

describe("parseListObjectsPage", () => {
  it("reads the objects and the next token of a truncated page", () => {
    const page = parseListObjectsPage(
      `<ListBucketResult xmlns="x">${OBJECT}${OBJECT.replace("e1", "e2")}<IsTruncated>true</IsTruncated><NextContinuationToken>t</NextContinuationToken></ListBucketResult>`,
    );
    expect(page).toEqual({ objects: [{ key: "a & b.md", etag: "e1", size: 3 }, { key: "a & b.md", etag: "e2", size: 3 }], nextToken: "t" });
  });

  it("answers null for another document, an object without a key and a truncated page without a token", () => {
    expect(parseListObjectsPage("<Error/>")).toBeNull();
    expect(parseListObjectsPage("<ListBucketResult><Contents><Size>1</Size></Contents></ListBucketResult>")).toBeNull();
    expect(parseListObjectsPage("<ListBucketResult><IsTruncated>true</IsTruncated></ListBucketResult>")).toBeNull();
  });

  it("reads a key with an entity that names no character", () => {
    const page = parseListObjectsPage(`<ListBucketResult>${OBJECT.replace("&amp;", "&#x110000;")}${OBJECT.replace("&amp;", "&#99999999999;")}</ListBucketResult>`);
    expect(page?.objects.map((object) => object.key)).toEqual(["a \uFFFD b.md", "a \uFFFD b.md"]);
  });

  // A hostile endpoint's page at the size cap. Reading it once takes milliseconds; rescanning it per tag took minutes,
  // so the bound is far from both.
  it.each(["<Contents>", "<Contents><Key>"])("reads a page of unclosed %s tags in one pass", (tag) => {
    const xml = `<ListBucketResult>${tag.repeat(Math.floor((4 * 1024 * 1024) / tag.length))}`;
    const startedAt = performance.now();
    expect(parseListObjectsPage(xml)).toEqual({ objects: [], nextToken: null });
    expect(performance.now() - startedAt).toBeLessThan(2_000);
  });
});

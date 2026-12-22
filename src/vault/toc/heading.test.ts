import { describe, expect, it } from "vitest";
import { splitIntoPassages } from "../index/split-into-passages.ts";
import { readHeading } from "./heading.ts";
import { extractNoteToc } from "./note-toc.ts";

describe("readHeading", () => {
  it.each([
    ["# Plan", { level: 1, title: "Plan" }],
    ["###   Q4 budget  ##  ", { level: 3, title: "Q4 budget" }],
    ["# a # b", { level: 1, title: "a # b" }],
    ["#tag", null],
    ["####### seven", null],
    ["# ", null],
    ["# ##", null],
    ["text", null],
  ])("reads %j", (line, heading) => {
    expect(readHeading(line)).toEqual(heading);
  });
});

// A note may be crafted to keep a pattern busy. Read once, these take milliseconds; retried per space, minutes.
describe("a note with very long runs of spaces or number signs", () => {
  const spaces = " ".repeat(300_000);
  it.each([
    ["a heading", `# a${spaces}b`],
    ["a heading that ends in spaces and signs", `# a${" #".repeat(150_000)}b`],
    ["a frontmatter value", `---\ntitle: a${spaces}b\n---\ntext`],
    ["a frontmatter value that ends in a line separator", `---\ntitle:${spaces}x\u2028\n---\ntext`],
    ["a frontmatter list", `---\ntags:\n${spaces}- a${spaces}b\n---\ntext`],
  ])("is read in one pass in %s", (_name, text) => {
    const startedAt = performance.now();
    extractNoteToc("Work/A.md", text);
    splitIntoPassages(text);
    expect(performance.now() - startedAt).toBeLessThan(2_000);
  });
});

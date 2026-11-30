import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { formatRichMessage } from "./format-rich-message.tsx";

function render(template: string, params: Parameters<typeof formatRichMessage>[1]): string {
  return renderToStaticMarkup(<p>{formatRichMessage(template, params)}</p>);
}

describe("formatRichMessage", () => {
  it("puts each node where its placeholder stands, keeping the text around it", () => {
    expect(render("Read from {source}. Branch: {branch}.", { source: <b>notes</b>, branch: <i>main</i> })).toBe(
      "<p>Read from <b>notes</b>. Branch: <i>main</i>.</p>",
    );
  });

  it("takes plain strings and escapes them", () => {
    expect(render("{a}:{b}", { a: "x<y", b: "z" })).toBe("<p>x&lt;y:z</p>");
  });

  it("leaves a placeholder without a value as written", () => {
    expect(render("Hello {name} and {other}", { name: "Ada" })).toBe("<p>Hello Ada and {other}</p>");
  });

  it("returns a template without placeholders unchanged, the empty one included", () => {
    expect(render("No values here.", {})).toBe("<p>No values here.</p>");
    expect(render("", {})).toBe("<p></p>");
  });
});

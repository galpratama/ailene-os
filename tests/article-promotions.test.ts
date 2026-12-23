import assert from "node:assert/strict";
import test from "node:test";
import { parseFragment, serialize } from "parse5";
import { splitArticleForPromotions } from "@/lib/article-promotions";

test("places two slots around thirds of the article without losing content", () => {
  const content = Array.from({ length: 9 }, (_, index) => `<p>Paragraph ${index} with equal length.</p>`).join("");
  const parts = splitArticleForPromotions(content);
  assert.deepEqual(parts.map((part) => parseFragment(part).childNodes.length), [3, 3, 3]);
  assert.equal(parts.join(""), content);
});

test("keeps nested lists, tables, code, heading ids and inline spacing intact", () => {
  const content = '<h2 id="first">First</h2><p>Alpha <strong>bold</strong> text.</p><ul><li>One<ul><li>Nested</li></ul></li></ul><h2 id="second">Second</h2><table><tr><td>Cell</td></tr></table><pre><code>&lt;div&gt;value&lt;/div&gt;</code></pre><p>Last</p>';
  const parts = splitArticleForPromotions(content);
  assert.equal(parts.join(""), serialize(parseFragment(content)));
  for (const part of parts) {
    const nodes = parseFragment(part).childNodes;
    assert.ok(!/^h[1-6]$/.test(nodes.at(-1)?.nodeName ?? ""));
    assert.equal(serialize(parseFragment(part)), part);
  }
  assert.equal(parts.filter((part) => part.includes("<table>")).length, 1);
  assert.equal(parts.filter((part) => part.includes("<pre>")).length, 1);
});

test("handles short, empty, wrapped and inline-only articles", () => {
  assert.deepEqual(splitArticleForPromotions(""), ["", "", ""]);
  assert.deepEqual(splitArticleForPromotions("<p>Only paragraph</p>"), ["", "<p>Only paragraph</p>", ""]);
  assert.deepEqual(splitArticleForPromotions("<p>One</p><p>Two</p>"), ["<p>One</p>", "<p>Two</p>", ""]);
  const content = "<p>One</p><p>Two</p><p>Three</p>";
  assert.equal(splitArticleForPromotions(`\n<div>\n${content}\n</div>\n`).join(""), content);
  assert.equal(splitArticleForPromotions("<strong>Hello</strong> <em>world</em>").join(""), "<strong>Hello</strong> <em>world</em>");
});

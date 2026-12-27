import assert from "node:assert/strict";
import { formatMarkdown, renderMarkdown, safeURL, renderTOC } from "../js/format.js";

const sample = [
  "## Quality Attributes",
  "This is **important** and *simple* and \x60code <unsafe>\x60.",
  "",
  ":::summary",
  "Architecture defines the major decisions.",
  ":::",
  "",
  ":::check",
  "Which attribute describes the time to respond?",
  "::answer",
  "**Performance.**",
  ":::",
  "",
  "| Term | Meaning |",
  "| :--- | ---: |",
  "| Latency | Response time |",
  "",
  "[Lecture 2 · slide 14](Materials/lecture-2.pdf#page=14)",
  "",
  "## Quality Attributes",
  "",
  "1. First",
  "   - Nested",
  "2. Second",
  "",
  "Math: $O(n^2)$, $\\frac{1}{2}$",
  "",
  "$$\\frac{a}{b}$$",
  "",
  "\x60\x60\x60javascript",
  "const x = 42;",
  "\x60\x60\x60",
  "",
  "<script>alert(1)</script>",
  "[Unsafe](javascript:alert%281%29)"
].join("\n");

const { html, headings } = formatMarkdown(sample);
assert.equal(headings.length, 2);
assert.equal(headings[0].id, "quality-attributes");
assert.equal(headings[1].id, "quality-attributes-2");
assert.match(html, /<strong>important<\/strong>/);
assert.match(html, /<em>simple<\/em>/);
assert.match(html, /<code>code &lt;unsafe&gt;<\/code>/);
assert.match(html, /class="callout callout-summary"/);
assert.match(html, /<details><summary>Показать ответ<\/summary>/);
assert.match(html, /<table>/);
assert.match(html, /class="source-badge"/);
assert.match(html, /href="Materials\/lecture-2.pdf#page=14"/);
assert.match(html, /<ol><li>First<ul><li>Nested<\/li><\/ul><\/li><li>Second<\/li><\/ol>/);
assert.match(html, /<msup>/);
assert.match(html, /<mfrac>/);
assert.match(html, /syntax-keyword/);
assert.match(html, /syntax-number/);
assert.ok(!html.includes("<script>"));
assert.ok(!html.includes('href="javascript:'));
assert.ok(renderTOC(headings).includes('data-heading-id="quality-attributes-2"'));
assert.equal(safeURL("javascript:alert(1)"), "");
assert.equal(safeURL("//example.com"), "");
assert.equal(safeURL("Materials/lecture.pdf#page=2"), "Materials/lecture.pdf#page=2");
assert.match(renderMarkdown("$\\unsupported{a}$"), /math-fallback/);
assert.equal(renderMarkdown(""), "");
console.log("All formatter tests passed.");

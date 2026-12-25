import { test } from "node:test";
import assert from "node:assert/strict";
import { linkifyPageRefs, parsePageHref } from "./pageRefs.ts";

test("links single page references", () => {
  assert.equal(linkifyPageRefs("See p. 4 for details.", 10), "See p. [4](#page-4) for details.");
  assert.equal(linkifyPageRefs("on page 12", 20), "on page [12](#page-12)");
});

test("links both ends of a page range", () => {
  assert.equal(linkifyPageRefs("pp. 5–6", 10), "pp. [5](#page-5)–[6](#page-6)");
});

test("leaves out-of-range pages as plain text", () => {
  assert.equal(linkifyPageRefs("p. 99", 10), "p. 99");
  assert.equal(linkifyPageRefs("p. 0", 10), "p. 0");
});

test("does not alter code or math", () => {
  const md = "`p. 4` and $p. 4$ and $$p. 4$$";
  assert.equal(linkifyPageRefs(md, 10), md);
});

test("parsePageHref accepts only valid page hrefs", () => {
  assert.equal(parsePageHref("#page-7"), 7);
  assert.equal(parsePageHref("#page-0"), null);
  assert.equal(parsePageHref("#page-x"), null);
  assert.equal(parsePageHref("https://example.com"), null);
  assert.equal(parsePageHref(undefined), null);
});

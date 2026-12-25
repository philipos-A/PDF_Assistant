import { test } from "node:test";
import assert from "node:assert/strict";
import { chunkForSpeech, markdownToSpeech } from "./speechText.ts";

test("markdownToSpeech replaces code blocks and display math", () => {
  assert.equal(markdownToSpeech("A\n```\nx=1\n```\nB"), "A (code omitted) B");
  assert.equal(markdownToSpeech("See $$E=mc^2$$ now"), "See (equation shown on screen) now");
});

test("markdownToSpeech strips formatting and expands page refs", () => {
  assert.equal(markdownToSpeech("## Title\n- **bold** [link](http://x.y)"), "Title bold link");
  assert.equal(markdownToSpeech("See p. 4 and pp. 5-6"), "See page 4 and pages 5-6");
});

test("chunkForSpeech splits on sentences within the max length", () => {
  const chunks = chunkForSpeech("One two. Three four. Five six.", 20);
  assert.deepEqual(chunks, ["One two.", "Three four.", "Five six."]);
});

test("chunkForSpeech keeps short text together and handles empty input", () => {
  assert.deepEqual(chunkForSpeech("Hello there."), ["Hello there."]);
  assert.deepEqual(chunkForSpeech(""), []);
});

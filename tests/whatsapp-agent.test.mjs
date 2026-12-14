import test from "node:test";
import assert from "node:assert/strict";
import { AGENT_KNOWLEDGE_LIMIT, nextKnowledgeCharacters } from "../lib/whatsapp-agent.ts";

const active = (title, content) => ({ title, content, status: "active" });

test("knowledge budget includes titles and the separator between active sources", () => {
  assert.equal(nextKnowledgeCharacters(0, null, active("A", "one")), 6);
  assert.equal(nextKnowledgeCharacters(6, null, active("B", "two")), 14);
});
test("editing or archiving a source keeps the other active source's budget", () => {
  assert.equal(nextKnowledgeCharacters(14, active("A", "one"), active("A", "longer")), 17);
  assert.equal(nextKnowledgeCharacters(14, active("A", "one"), { title: "A", content: "one", status: "inactive" }), 6);
  assert.equal(nextKnowledgeCharacters(6, active("A", "one"), { title: "A", content: "one", status: "inactive" }), 0);
});
test("unicode characters match Python and Postgres counting rather than UTF-16 length", () => {
  assert.equal(nextKnowledgeCharacters(0, null, active("AI", "😀")), 5);
});
test("an inactive draft does not consume active context", () => {
  assert.equal(nextKnowledgeCharacters(6, null, { title: "Draft", content: "x".repeat(10000), status: "inactive" }), 6);
});
test("the boundary keeps a 6000-character source intact", () => {
  assert.equal(nextKnowledgeCharacters(0, null, active("A", "x".repeat(5997))), AGENT_KNOWLEDGE_LIMIT);
  assert.equal(nextKnowledgeCharacters(0, null, active("A", "x".repeat(5998))), AGENT_KNOWLEDGE_LIMIT + 1);
});

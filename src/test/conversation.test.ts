import { describe, expect, it } from "vitest";
import { branchSeed, providerHistory } from "@/live/conversation";
import type { Pair } from "@/explorer/types";
const opening = { name: "author", model: false, text: "Begin", privateTo: [] };
const reply = { name: "writer", model: true, text: "Saved reply", privateTo: [] };
const episode = {
  messages: [reply],
  changes: [{ path: "draft.md", text: "Final" }],
  checks: [],
  terms: [],
  meldLogit: null,
  toolCalls: 0,
  lengthCutoffs: 0,
};
const pair: Pair = {
  id: "test",
  opening,
  files: [{ path: "draft.md", text: "Starting" }],
  base: episode,
  trained: episode,
  trace: null,
};
describe("one continuable conversation", () => {
  it("continues with all saved messages and final files without modifying the original", () => {
    const branch = branchSeed(pair, "trained", false);
    expect(branch.messages.map((m) => m.message.text)).toEqual(["Begin", "Saved reply"]);
    expect(branch.files).toEqual([{ path: "draft.md", text: "Final" }]);
    expect(pair.files[0]?.text).toBe("Starting");
    expect(providerHistory(branch.messages).map((m) => m.role)).toEqual(["user", "assistant"]);
    expect(providerHistory(branch.messages).map((m) => m.content)).toEqual([
      "Begin",
      [{ type: "text", text: "Saved reply" }],
    ]);
  });
  it("starts new with initial documents and no saved conversation history", () => {
    const branch = branchSeed(pair, "trained", true);
    expect(branch.messages).toEqual([]);
    expect(branch.files).toEqual([{ path: "draft.md", text: "Starting" }]);
  });
});

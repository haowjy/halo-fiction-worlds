import { describe, expect, it } from "vitest";
import { completedFiles, replayMessages } from "@/explorer/world";
import type { Message } from "@/explorer/types";

describe("world beside recorded conversation", () => {
  it("keeps untouched files, applies actual writes and excludes deleted files", () => {
    expect(
      completedFiles(
        [
          { path: "canon.md", text: "canon" },
          { path: "draft.md", text: "old" },
          { path: "cut.md", text: "cut" },
        ],
        [
          { path: "draft.md", text: "new" },
          { path: "cut.md", text: null },
          { path: "notes.md", text: "notes" },
        ],
      ),
    ).toEqual([
      { path: "canon.md", text: "canon" },
      { path: "draft.md", text: "new" },
      { path: "notes.md", text: "notes" },
    ]);
  });
  it("replays the shared opening before real messages, without adding missing turns", () => {
    const opening: Message = { name: "author", model: false, text: "start", privateTo: [] };
    const reply: Message = { name: "writer", model: true, text: "reply", privateTo: [] };
    expect(replayMessages(opening, [reply], 1)).toEqual([opening]);
    expect(replayMessages(opening, [reply], 2)).toEqual([opening, reply]);
    expect(replayMessages(opening, [reply], 99)).toEqual([opening, reply]);
    expect(replayMessages(opening, [], 0)).toEqual([opening]);
  });
});

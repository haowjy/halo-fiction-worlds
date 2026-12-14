import { describe, expect, it } from "vitest";
import { snapshotSchema } from "@/lib/conversation-schema";
import { Workspace } from "@/live/workspace";
import { modelUpstream } from "@/live/relay";

describe("private saved conversations", () => {
  it("restores files then resets to the immutable seed", () => {
    const workspace = new Workspace([{ path: "seed.md", text: "Seed" }]);
    workspace.replace([{ path: "draft.md", text: "Saved edit" }]);
    expect(workspace.snapshot()).toEqual([{ path: "draft.md", text: "Saved edit" }]);
    workspace.reset();
    expect(workspace.snapshot()).toEqual([{ path: "seed.md", text: "Seed" }]);
  });
  it("saves only messages and files, excluding connection keys", () => {
    const parsed = snapshotSchema.parse({
      messages: "[]",
      files: [],
      key: "not-a-real-key",
      connection: { key: "not-a-real-key" },
    });
    expect(parsed).toEqual({ messages: "[]", files: [] });
  });
  it("rejects invalid stored messages and escaping file paths", () => {
    expect(snapshotSchema.safeParse({ messages: '[{"role":"recorded"}]', files: [] }).success).toBe(
      false,
    );
    expect(
      snapshotSchema.safeParse({ messages: "[]", files: [{ path: "../outside.md", text: "No" }] })
        .success,
    ).toBe(false);
  });
});

describe("one server model relay", () => {
  it("sends each supported provider only to its own HTTPS host", () => {
    const providers = {
      openai: "https://api.openai.com/v1",
      anthropic: "https://api.anthropic.com",
      openrouter: "https://openrouter.ai/api/v1",
      huggingface: "https://router.huggingface.co/v1",
      tinker: "https://tinker.thinkingmachines.dev/services/tinker-prod/oai/api/v1",
    };
    for (const [provider, base] of Object.entries(providers)) {
      expect(modelUpstream(provider, base, "chat/completions")).toBe(`${base}/chat/completions`);
      expect(modelUpstream(provider, "https://evil.example/v1", "chat/completions")).toBeNull();
    }
    expect(modelUpstream("openai", "http://api.openai.com/v1", "chat/completions")).toBeNull();
    expect(
      modelUpstream("openai", "https://api.openai.com@evil.example/v1", "chat/completions"),
    ).toBeNull();
    expect(modelUpstream("openai", "https://api.openai.com/v1", "../files")).toBeNull();
  });
});

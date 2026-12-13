import { describe, expect, it } from "vitest";
import {
  classifyChange,
  formatReward,
  formatSigned,
  percent,
  statusOf,
  summarize,
} from "@/explorer/summary";
import type { Result, Task } from "@/explorer/types";
import { tinkerUpstream } from "@/live/relay";
import { Workspace } from "@/live/workspace";

function result(solved: boolean, truncated: boolean, reward: number): Result {
  return { solved, truncated, reward };
}

function task(i: number, base: Result, trained: Result, kind = "proposed", paired = true): Task {
  return { id: `t${i}`, slug: `t${i}`, world: "w", label: "W", kind, title: `T${i}`, paired, base, trained };
}

describe("all-task summary", () => {
  it("counts solved and cut-off runs over all 41 tasks, not just the paired ones", () => {
    const tasks = Array.from({ length: 41 }, (_, i) =>
      task(i, result(i < 27, i >= 35, i < 27 ? 1 : 0), result(i < 25, i >= 30, 0), "proposed", i < 28),
    );
    const s = summarize(tasks);
    expect(s.all.n).toBe(41);
    expect(s.all.base.solved).toBe(27);
    expect(percent(s.all.base.solved, s.all.n)).toBe("65.9%");
    expect(s.all.base.truncated).toBe(6);
    expect(s.all.trained.solved).toBe(25);
    expect(percent(s.all.trained.solved, s.all.n)).toBe("61.0%");
    expect(s.all.trained.truncated).toBe(11);
    expect(s.paired.n).toBe(28);
  });

  it("keeps negative rewards in the mean and shows three decimals", () => {
    const s = summarize([
      task(0, result(false, false, -0.5), result(true, false, 1)),
      task(1, result(false, false, 0), result(true, false, 0.5)),
    ]);
    expect(formatReward(s.all.base.meanReward ?? 0)).toBe("-0.250");
    expect(formatReward(s.all.trained.meanReward ?? 0)).toBe("0.750");
  });
});

describe("statuses and scores", () => {
  it("shows Truncated ahead of Solved or Not solved", () => {
    expect(statusOf(result(true, true, 1))).toBe("Truncated");
    expect(statusOf(result(true, false, 1))).toBe("Solved");
    expect(statusOf(result(false, false, -0.2))).toBe("Not solved");
  });

  it("treats a missing contribution as not recorded, not zero", () => {
    expect(formatSigned(null)).toBe("not recorded");
    expect(formatSigned(0)).toBe("0.000");
    expect(formatSigned(-0.7)).toBe("-0.700");
    expect(formatSigned(0.2)).toBe("+0.200");
  });
});

describe("changed files", () => {
  it("classifies by exact starting path", () => {
    expect(classifyChange(undefined, "text")).toBe("new");
    expect(classifyChange("before", "after")).toBe("modified");
    expect(classifyChange("before", null)).toBe("deleted");
  });
});

describe("live workspace", () => {
  const start = [{ path: "notes/a.md", text: "red door, red key" }];

  it("edits only when the passage appears exactly once", () => {
    const ws = new Workspace(start);
    expect(() => ws.edit("notes/a.md", "red", "blue")).toThrow(/more than once/);
    expect(() => ws.edit("notes/a.md", "green", "blue")).toThrow(/not found/);
    ws.edit("notes/a.md", "red door", "blue door");
    expect(ws.read("notes/a.md")).toBe("blue door, red key");
    expect(ws.changeOf("notes/a.md")).toBe("modified");
  });

  it("tracks new and deleted files and restores the start on reset", () => {
    const ws = new Workspace(start);
    ws.write("scene.md", "A scene.");
    ws.delete("notes/a.md");
    expect(ws.changes()).toEqual([
      { path: "notes/a.md", kind: "deleted" },
      { path: "scene.md", kind: "new" },
    ]);
    ws.reset();
    expect(ws.changes()).toEqual([]);
    expect(ws.read("notes/a.md")).toBe("red door, red key");
  });

  it("refuses paths that leave the workspace", () => {
    const ws = new Workspace(start);
    expect(() => ws.write("../outside.md", "x")).toThrow(/not a valid file path/);
  });
});

describe("Tinker relay", () => {
  it("forwards only to Tinker's own host", () => {
    expect(tinkerUpstream(null)).toBe(
      "https://tinker.thinkingmachines.dev/services/tinker-prod/oai/api/v1/chat/completions",
    );
    expect(tinkerUpstream("https://tinker.thinkingmachines.dev/other/v1/")).toBe(
      "https://tinker.thinkingmachines.dev/other/v1/chat/completions",
    );
    expect(tinkerUpstream("https://evil.example/v1")).toBeNull();
    expect(tinkerUpstream("http://tinker.thinkingmachines.dev/v1")).toBeNull();
    expect(tinkerUpstream("https://tinker.thinkingmachines.dev.evil.example/v1")).toBeNull();
    expect(tinkerUpstream("https://user@tinker.thinkingmachines.dev/v1")).toBeNull();
    expect(tinkerUpstream("not a url")).toBeNull();
  });
});

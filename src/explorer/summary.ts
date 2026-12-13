import type { Result, Side, Task } from "./types";

export type Status = "Truncated" | "Solved" | "Not solved";

/** Truncated takes priority over solved / not solved. */
export function statusOf(r: Result): Status {
  if (r.truncated) return "Truncated";
  return r.solved ? "Solved" : "Not solved";
}

export type SideStats = { solved: number; truncated: number; meanReward: number | null };
export type Row = { label: string; n: number; base: SideStats; trained: SideStats };

function sideStats(tasks: Task[], side: Side): SideStats {
  let solved = 0;
  let truncated = 0;
  let sum = 0;
  for (const t of tasks) {
    const r = t[side];
    if (r.solved) solved += 1;
    if (r.truncated) truncated += 1;
    sum += r.reward;
  }
  return { solved, truncated, meanReward: tasks.length ? sum / tasks.length : null };
}

function row(label: string, tasks: Task[]): Row {
  return {
    label,
    n: tasks.length,
    base: sideStats(tasks, "base"),
    trained: sideStats(tasks, "trained"),
  };
}

/** All tasks, then each kind in first-seen order, then the paired subset. */
export function summarize(tasks: Task[]): { all: Row; kinds: Row[]; paired: Row } {
  const kinds: string[] = [];
  for (const t of tasks) if (!kinds.includes(t.kind)) kinds.push(t.kind);
  return {
    all: row("All", tasks),
    kinds: kinds.map((k) =>
      row(
        humanize(k),
        tasks.filter((t) => t.kind === k),
      ),
    ),
    paired: row(
      "Paired",
      tasks.filter((t) => t.paired),
    ),
  };
}

export function percent(part: number, whole: number): string {
  if (whole === 0) return "n/a";
  return `${((part / whole) * 100).toFixed(1)}%`;
}

/** Three decimals, negatives preserved. */
export function formatReward(value: number): string {
  return value.toFixed(3);
}

/** Signed contribution; null means not recorded, which is not zero. */
export function formatSigned(value: number | null): string {
  if (value === null) return "not recorded";
  if (value > 0) return `+${value.toFixed(3)}`;
  return value.toFixed(3);
}

export function humanize(name: string): string {
  const words = name.replace(/[_-]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export type ChangeKind = "new" | "modified" | "deleted";

/** Compare a final text with the starting text at the same exact path. */
export function classifyChange(original: string | undefined, final: string | null): ChangeKind {
  if (final === null) return "deleted";
  return original === undefined ? "new" : "modified";
}

export type WorldGroup = { world: string; label: string; tasks: Task[] };

export function groupByWorld(tasks: Task[]): WorldGroup[] {
  const groups: WorldGroup[] = [];
  for (const t of tasks) {
    const g = groups.find((x) => x.world === t.world);
    if (g) g.tasks.push(t);
    else groups.push({ world: t.world, label: t.label, tasks: [t] });
  }
  return groups;
}

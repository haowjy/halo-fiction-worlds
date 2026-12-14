export type Result = { solved: boolean; truncated: boolean; reward: number };
export type Task = {
  id: string;
  slug: string;
  world: string;
  label: string;
  kind: string;
  title: string;
  paired: boolean;
  base: Result;
  trained: Result;
};
export type Index = { version: 1; tasks: Task[] };
export type Message = { name: string; model: boolean; text: string; privateTo: string[] };
export type Episode = {
  messages: Message[];
  changes: { path: string; text: string | null }[];
  checks: { name: string; pass: boolean }[];
  terms: { name: string; value: number | null }[];
  meldLogit: number | null;
  toolCalls: number;
  lengthCutoffs: number;
};
export type TraceStep = {
  index: number;
  tool: string;
  pattern: string | null;
  excerpt: string | null;
};
export type StartingFile = { path: string; text: string };
export type Pair = {
  id: string;
  opening: Message;
  files: StartingFile[];
  base: Episode;
  trained: Episode;
  trace: null | TraceStep[];
};

/** Data keys: base = Dec 10 baseline run, trained = checkpoint-5 run. */
export type Side = "base" | "trained";
export type Mode = "compare" | "cowrite";

export const SIDES: readonly Side[] = ["base", "trained"];
export const SIDE_LABEL: Record<Side, { short: string; long: string }> = {
  base: {
    short: "Base · Inkling-2-Mini",
    long: "Dec 10 baseline · base Inkling-2-Mini, earlier settings",
  },
  trained: { short: "Eval · checkpoint-5", long: "checkpoint-5 · behaves like base" },
};
export const DEFAULT_SLUG = "devtavern6-001--proposed-2";

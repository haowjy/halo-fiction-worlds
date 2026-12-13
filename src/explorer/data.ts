import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Index, Pair, Task } from "./types";

export type Load<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: T };

async function fetchJson(url: string, signal: AbortSignal): Promise<unknown> {
  let res: Response;
  try {
    // Let static hosts negotiate normally. The live preview rejects JSON-only
    // requests for missing assets; validate the response body below instead.
    res = await fetch(url, { signal, cache: "no-cache" });
  } catch (err) {
    if (signal.aborted) throw err;
    throw new Error("the request did not reach the server");
  }
  const text = await res.text();
  const looksLikeHtml = /^\s*</.test(text);
  if (!res.ok) {
    throw new Error(
      res.status === 404 || looksLikeHtml
        ? `the file is not published here yet (HTTP ${res.status})`
        : `the server answered HTTP ${res.status}`,
    );
  }
  if (looksLikeHtml) throw new Error("the server returned a web page instead of JSON");
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new Error("the file is not valid JSON");
  }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function parseIndex(v: unknown): Index {
  if (!isRecord(v) || v["version"] !== 1) throw new Error("the index has an unexpected version");
  if (!Array.isArray(v["tasks"])) throw new Error("the index has no task list");
  return v as Index;
}

export function parsePair(v: unknown, task: Task): Pair {
  if (!isRecord(v)) throw new Error("the task file has an unexpected shape");
  if (v["id"] !== task.id) throw new Error("the task file belongs to a different task");
  if (!isRecord(v["opening"]) || !Array.isArray(v["files"])) {
    throw new Error("the task file has an unexpected shape");
  }
  if (!isRecord(v["base"]) || !isRecord(v["trained"])) {
    throw new Error("the task file has an unexpected shape");
  }
  return v as Pair;
}

/**
 * Fetches one JSON file. Results are tagged with the request key, so a
 * different URL or a retry never shows the previous file's data.
 */
function useJson<T>(url: string | null, parse: (v: unknown) => T, nonce: number): Load<T> {
  const key = `${url ?? ""}#${nonce}`;
  const [state, setState] = useState<{ key: string; load: Load<T> }>({
    key,
    load: { status: "loading" },
  });
  const parseRef = useRef(parse);
  parseRef.current = parse;

  useEffect(() => {
    if (url === null) return;
    const controller = new AbortController();
    setState({ key, load: { status: "loading" } });
    fetchJson(url, controller.signal)
      .then((raw) => {
        if (controller.signal.aborted) return;
        setState({ key, load: { status: "ready", data: parseRef.current(raw) } });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const reason = err instanceof Error ? err.message : "unknown error";
        setState({ key, load: { status: "error", message: `Couldn't load ${url}: ${reason}.` } });
      });
    return () => controller.abort();
  }, [url, key]);

  return state.key === key ? state.load : { status: "loading" };
}

export function useIndex(nonce: number): Load<Index> {
  return useJson("/data/index.json", parseIndex, nonce);
}

export function usePair(task: Task | null, nonce: number): Load<Pair> {
  const url = task ? `/data/tasks/${encodeURIComponent(task.slug)}.json` : null;
  return useJson(url, (v) => parsePair(v, task as Task), nonce);
}

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/** The slug in the address bar after #, or "" when there is none. */
export function useHashSlug(): string {
  const hash = useSyncExternalStore(
    subscribeHash,
    () => window.location.hash,
    () => "",
  );
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

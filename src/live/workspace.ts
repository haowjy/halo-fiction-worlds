import { classifyChange, type ChangeKind } from "@/explorer/summary";

export type WorkspaceChange = { path: string; kind: ChangeKind };

export function normalizePath(raw: string): string {
  const path = raw.trim().replace(/^\.?\/+/, "");
  if (path === "" || path.split("/").some((part) => part === ".." || part === "")) {
    throw new Error(`"${raw}" is not a valid file path.`);
  }
  return path;
}

/**
 * The files the live chat can read and change. Tools operate in memory;
 * validated snapshots are saved separately by the app, never to recorded data.
 */
export class Workspace {
  private readonly original: Map<string, string>;
  private files: Map<string, string>;
  private version = 0;
  private readonly listeners = new Set<() => void>();

  constructor(starting: readonly { path: string; text: string }[]) {
    this.original = new Map(starting.map((f) => [f.path, f.text]));
    this.files = new Map(this.original);
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getVersion = () => this.version;

  private changed() {
    this.version += 1;
    for (const listener of this.listeners) listener();
  }

  list(): string[] {
    return [...this.files.keys()].sort();
  }

  /** Every path that exists now or existed at the start, sorted. */
  allPaths(): string[] {
    return [...new Set([...this.original.keys(), ...this.files.keys()])].sort();
  }

  read(path: string): string | undefined {
    return this.files.get(path);
  }

  readOriginal(path: string): string | undefined {
    return this.original.get(path);
  }

  write(rawPath: string, text: string): ChangeKind {
    const path = normalizePath(rawPath);
    const existed = this.files.has(path);
    this.files.set(path, text);
    this.changed();
    return existed ? "modified" : "new";
  }

  /** Replace one passage. The passage must appear exactly once in the file. */
  edit(rawPath: string, oldText: string, newText: string): void {
    const path = normalizePath(rawPath);
    const current = this.files.get(path);
    if (current === undefined) throw new Error(`${path} does not exist.`);
    if (oldText === "") throw new Error("The text to replace is empty.");
    const first = current.indexOf(oldText);
    if (first === -1) throw new Error(`The text to replace was not found in ${path}.`);
    if (current.indexOf(oldText, first + 1) !== -1) {
      throw new Error(
        `The text to replace appears more than once in ${path}. Include more surrounding text.`,
      );
    }
    this.files.set(path, current.slice(0, first) + newText + current.slice(first + oldText.length));
    this.changed();
  }

  delete(rawPath: string): void {
    const path = normalizePath(rawPath);
    if (!this.files.delete(path)) throw new Error(`${path} does not exist.`);
    this.changed();
  }

  reset(): void {
    this.files = new Map(this.original);
    this.changed();
  }

  replace(files: readonly { path: string; text: string }[]): void {
    this.files = new Map(files.map((f) => [normalizePath(f.path), f.text]));
    this.changed();
  }

  snapshot(): { path: string; text: string }[] {
    return [...this.files].map(([path, text]) => ({ path, text }));
  }

  changeOf(path: string): ChangeKind | null {
    const original = this.original.get(path);
    const current = this.files.get(path);
    if (current === undefined) return original === undefined ? null : "deleted";
    if (original === current) return null;
    return classifyChange(original, current);
  }

  changes(): WorkspaceChange[] {
    const out: WorkspaceChange[] = [];
    for (const path of this.allPaths()) {
      const kind = this.changeOf(path);
      if (kind) out.push({ path, kind });
    }
    return out;
  }
}

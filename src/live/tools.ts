import type { AgentTool } from "@mariozechner/pi-agent-core";
import { Type } from "@mariozechner/pi-ai";
import { normalizePath, type Workspace } from "./workspace";

function text(value: string) {
  return { content: [{ type: "text" as const, text: value }], details: null };
}

const MAX_GREP_LINES = 80;

/** The tools pi gives the model: everything acts on the in-browser workspace only. */
export function createTools(ws: Workspace): AgentTool<any>[] {
  const listFiles: AgentTool<any> = {
    name: "list_files",
    label: "List files",
    description: "List every file path in the workspace.",
    parameters: Type.Object({}),
    execute: async () => {
      const paths = ws.list();
      return text(paths.length ? paths.join("\n") : "The workspace has no files.");
    },
  };

  const readFile: AgentTool<any> = {
    name: "read_file",
    label: "Read file",
    description: "Read the full text of one file.",
    parameters: Type.Object({ path: Type.String({ description: "File path" }) }),
    execute: async (_id, raw: unknown) => {
      const params = raw as { path: string };
      const path = normalizePath(params.path);
      const content = ws.read(path);
      if (content === undefined) throw new Error(`${path} does not exist.`);
      return text(content);
    },
  };

  const grep: AgentTool<any> = {
    name: "grep",
    label: "Search files",
    description:
      "Search all files for a pattern (case-insensitive regular expression). Returns matching lines as path:line: text.",
    parameters: Type.Object({ pattern: Type.String({ description: "Pattern to search for" }) }),
    execute: async (_id, raw: unknown) => {
      const params = raw as { pattern: string };
      let re: RegExp;
      try {
        re = new RegExp(params.pattern, "i");
      } catch {
        re = new RegExp(params.pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      }
      const hits: string[] = [];
      for (const path of ws.list()) {
        const lines = (ws.read(path) ?? "").split("\n");
        lines.forEach((line, i) => {
          if (hits.length < MAX_GREP_LINES && re.test(line)) hits.push(`${path}:${i + 1}: ${line}`);
        });
      }
      return text(hits.length ? hits.join("\n") : "No matches.");
    },
  };

  const writeFile: AgentTool<any> = {
    name: "write_file",
    label: "Write file",
    description: "Create a file, or replace the whole text of an existing file.",
    parameters: Type.Object({
      path: Type.String({ description: "File path" }),
      text: Type.String({ description: "The complete new text of the file" }),
    }),
    execute: async (_id, raw: unknown) => {
      const params = raw as { path: string; text: string };
      const kind = ws.write(params.path, params.text);
      return text(kind === "new" ? `Created ${params.path}.` : `Replaced ${params.path}.`);
    },
  };

  const editFile: AgentTool<any> = {
    name: "edit_file",
    label: "Edit file",
    description:
      "Replace one passage in a file. old_text must match exactly and appear exactly once.",
    parameters: Type.Object({
      path: Type.String({ description: "File path" }),
      old_text: Type.String({ description: "Exact text to replace" }),
      new_text: Type.String({ description: "Replacement text" }),
    }),
    execute: async (_id, raw: unknown) => {
      const params = raw as { path: string; old_text: string; new_text: string };
      ws.edit(params.path, params.old_text, params.new_text);
      return text(`Edited ${params.path}.`);
    },
  };

  const deleteFile: AgentTool<any> = {
    name: "delete_file",
    label: "Delete file",
    description: "Delete one file.",
    parameters: Type.Object({ path: Type.String({ description: "File path" }) }),
    execute: async (_id, raw: unknown) => {
      const params = raw as { path: string };
      ws.delete(params.path);
      return text(`Deleted ${params.path}.`);
    },
  };

  return [listFiles, readFile, grep, writeFile, editFile, deleteFile];
}

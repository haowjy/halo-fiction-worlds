import { useState, useSyncExternalStore, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FileTreePicker } from "@/explorer/FileTreePicker";
import { ChangeBadge, Prose } from "@/explorer/parts";
import type { Workspace } from "./workspace";

export function FileExplorer({
  workspace,
  collapseControl,
  onDraft,
}: {
  workspace: Workspace;
  collapseControl?: ReactNode;
  onDraft?: () => void;
}) {
  useSyncExternalStore(workspace.subscribe, workspace.getVersion, workspace.getVersion);
  const paths = workspace.allPaths();
  const [selected, setSelected] = useState<string | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);
  const current = selected !== null && paths.includes(selected) ? selected : (paths[0] ?? null);
  const kind = current === null ? null : workspace.changeOf(current);
  const original = current === null ? undefined : workspace.readOriginal(current);
  const text = current === null ? undefined : workspace.read(current);
  const viewingOriginal = kind === "deleted" || (kind === "modified" && showOriginal);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="workspace-toolbar">
        {current !== null ? (
          <>
            <div className="min-w-0 flex-1">
              <FileTreePicker
                label="Workspace document"
                paths={paths.map((path) => {
                  const note = workspace.changeOf(path);
                  return { path, ...(note ? { note } : {}) };
                })}
                value={current}
                onChange={(v) => {
                  setSelected(v);
                  setShowOriginal(false);
                }}
              />
            </div>
            {kind && <ChangeBadge kind={kind} />}
            {kind === "modified" && (
              <Button
                variant="outline"
                size="sm"
                aria-pressed={showOriginal}
                onClick={() => setShowOriginal((v) => !v)}
              >
                {showOriginal ? "Show current" : "Original"}
              </Button>
            )}
          </>
        ) : (
          <span className="flex-1 text-xs font-medium">World</span>
        )}
        {collapseControl}
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <div className="mx-auto max-w-[72ch] px-6 py-4 sm:px-9">
          {current === null ? (
            <div className="space-y-3">
              <h4 className="font-medium">No documents yet</h4>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Ask your writing partner to draft the opening or build the world. Documents will
                appear here as the AI creates them.
              </p>
              {onDraft && (
                <Button variant="outline" size="sm" onClick={onDraft}>
                  Draft the opening in chat
                </Button>
              )}
            </div>
          ) : (
            <>
              {kind === "deleted" && (
                <p className="mb-4 text-xs text-muted-foreground">
                  Deleted in this session. Showing the original text.
                </p>
              )}
              <Prose text={(viewingOriginal ? original : text) ?? ""} />
            </>
          )}
        </div>
      </ScrollArea>
      <footer className="flex justify-between gap-3 border-t px-3 py-1 text-[11px] text-muted-foreground">
        <span>{workspace.list().length} documents</span>
        <span>Private to this browser</span>
      </footer>
    </div>
  );
}

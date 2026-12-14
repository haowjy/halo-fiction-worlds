import { useState, useSyncExternalStore, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FileTreePicker } from "@/explorer/FileTreePicker";
import { ChangeBadge, Prose } from "@/explorer/parts";
import type { Workspace } from "./workspace";

export function FileExplorer({
  workspace,
  collapseControl,
}: {
  workspace: Workspace;
  collapseControl?: ReactNode;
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
      <div className="flex h-11 shrink-0 items-center gap-2 border-b px-3">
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
            <div className="py-10">
              <p className="mb-4 text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                A blank page, full of possibility
              </p>
              <h5 className="mb-4 font-serif text-3xl">This world starts with you.</h5>
              <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
                This session has no starting documents. Ask your writing partner to create a draft
                or working notes, and they will appear here.
              </p>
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

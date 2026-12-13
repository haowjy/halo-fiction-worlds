import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChangeBadge, Prose } from "@/explorer/parts";
import { cn } from "@/lib/utils";
import type { Workspace } from "./workspace";

export function FileExplorer({ workspace }: { workspace: Workspace }) {
  useSyncExternalStore(workspace.subscribe, workspace.getVersion, workspace.getVersion);
  const paths = workspace.allPaths();
  const [selected, setSelected] = useState<string | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);
  const current = selected !== null && paths.includes(selected) ? selected : (paths[0] ?? null);
  const kind = current === null ? null : workspace.changeOf(current);
  const original = current === null ? undefined : workspace.readOriginal(current);
  const text = current === null ? undefined : workspace.read(current);
  const viewingOriginal = kind === "deleted" || (kind === "modified" && showOriginal);
  const hasChanges = workspace.changes().length > 0;

  return (
    <div className="min-w-0">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-semibold">Files ({workspace.list().length})</h4>
        <Button
          variant="outline"
          size="sm"
          disabled={!hasChanges}
          onClick={() => {
            workspace.reset();
            setShowOriginal(false);
          }}
        >
          Reset workspace
        </Button>
      </div>
      {paths.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          This task has no starting files. Files the model creates will appear here.
        </p>
      ) : (
        <ScrollArea className="max-h-56 rounded-sm border">
          <ul aria-label="Workspace files">
            {paths.map((path) => {
              const change = workspace.changeOf(path);
              const active = path === current;
              return (
                <li key={path} className="border-b last:border-b-0">
                  <button
                    type="button"
                    aria-current={active ? "true" : undefined}
                    onClick={() => {
                      setSelected(path);
                      setShowOriginal(false);
                    }}
                    className={cn(
                      "grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-2 py-1.5 text-left hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
                      active && "bg-accent",
                    )}
                  >
                    <span
                      className={cn(
                        "path-text min-w-0",
                        change === "deleted" && "line-through",
                        active && "font-semibold",
                      )}
                    >
                      {path}
                    </span>
                    {change && <ChangeBadge kind={change} />}
                  </button>
                </li>
              );
            })}
          </ul>
        </ScrollArea>
      )}

      {current !== null && (
        <div className="mt-3">
          <div className="mb-1.5 flex flex-wrap items-center gap-2 text-sm">
            <span className="path-text min-w-0 font-semibold">{current}</span>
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
          </div>
          {kind === "deleted" && (
            <p className="mb-1.5 text-xs text-muted-foreground">
              Deleted in this session. Showing the original text.
            </p>
          )}
          <div className="max-h-[28rem] overflow-y-auto rounded-sm border bg-card px-3 py-2">
            <Prose text={(viewingOriginal ? original : text) ?? ""} className="text-[15px]" />
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChangeBadge, Prose } from "@/explorer/parts";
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
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
        <div>
          <h4 className="text-sm font-semibold">Your world</h4>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Drafts and notes · changes appear as you chat
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          disabled={!hasChanges}
          onClick={() => {
            workspace.reset();
            setShowOriginal(false);
          }}
        >
          Reset workspace
        </Button>
      </header>
      {current !== null && (
        <div className="flex flex-wrap items-center gap-2 border-b px-5 py-3">
          <Select
            value={current}
            onValueChange={(v) => {
              setSelected(v);
              setShowOriginal(false);
            }}
          >
            <SelectTrigger
              aria-label="Workspace document"
              className="min-w-0 flex-1 font-mono text-xs"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-w-[calc(100vw-2rem)]">
              {paths.map((path) => (
                <SelectItem key={path} value={path} className="font-mono text-xs">
                  {path}
                  {workspace.changeOf(path) ? ` · ${workspace.changeOf(path)}` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
      )}
      <ScrollArea className="min-h-0 flex-1">
        <div className="mx-auto max-w-[72ch] px-6 py-8 sm:px-9 sm:py-10">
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
              <p className="mb-5 text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                {viewingOriginal ? "Original version" : "Your live workspace"}
              </p>
              <h5 className="mb-6 font-serif text-2xl">{current.split("/").pop()}</h5>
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
      <footer className="flex justify-between gap-3 border-t px-5 py-3 text-xs text-muted-foreground">
        <span>{workspace.list().length} documents</span>
        <span>Only in this tab · not saved</span>
      </footer>
    </div>
  );
}

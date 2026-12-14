import { useState } from "react";
import { FileText as FileIcon } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PathSelect, Prose } from "./parts";
import { completedFiles } from "./world";
import { SIDE_LABEL, type Pair, type Side } from "./types";

export function WorldReader({ pair, side }: { pair: Pair; side: Side }) {
  const [version, setVersion] = useState("completed");
  const [selected, setSelected] = useState("");
  const files =
    version === "starting" ? pair.files : completedFiles(pair.files, pair[side].changes);
  const written =
    version === "completed" ? pair[side].changes.find((change) => change.text !== null) : undefined;
  const file =
    files.find((f) => f.path === selected) ??
    files.find((f) => f.path === written?.path) ??
    files[0];
  return (
    <section aria-label="World reader" className="workspace-panel flex min-w-0 flex-col bg-card">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
        <div>
          <h3 className="text-sm font-semibold">The world</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Drafts, characters, and working notes
          </p>
        </div>
        <Tabs
          value={version}
          onValueChange={(v) => {
            setVersion(v);
            setSelected("");
          }}
        >
          <TabsList aria-label="World version">
            <TabsTrigger value="completed">Written</TabsTrigger>
            <TabsTrigger value="starting">Starting point</TabsTrigger>
          </TabsList>
        </Tabs>
      </header>
      {file && (
        <div className="flex items-center gap-3 border-b px-5 py-3">
          <FileIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          <PathSelect
            label="World document"
            paths={files}
            value={file.path}
            onChange={setSelected}
          />
        </div>
      )}
      <ScrollArea className="min-h-0 flex-1">
        <div className="mx-auto max-w-[72ch] px-6 py-8 sm:px-9 sm:py-10">
          <p className="mb-5 text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            {file
              ? version === "starting"
                ? "Before the conversation"
                : `Completed version · ${SIDE_LABEL[side].short}`
              : "The author's starting idea"}
          </p>
          <h4 className="mb-6 font-serif text-2xl leading-snug">
            {file ? file.path.split("/").pop() : "Where this world begins"}
          </h4>
          {!file && (
            <p className="mb-5 text-sm text-muted-foreground">
              No documents in this version. Here is the real opening request.
            </p>
          )}
          <Prose text={file?.text ?? pair.opening.text} />
        </div>
      </ScrollArea>
      <footer className="flex justify-between gap-3 border-t px-5 py-3 text-xs text-muted-foreground">
        <span>
          {files.length} {files.length === 1 ? "document" : "documents"}
        </span>
        <span>
          {version === "starting" ? "Original inputs" : "Final recorded files, not a live replay"}
        </span>
      </footer>
    </section>
  );
}

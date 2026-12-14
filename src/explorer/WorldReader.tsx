import { useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PathSelect, Prose } from "./parts";
import { completedFiles } from "./world";
import { type Pair, type Side } from "./types";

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
    <section aria-label="World reader" className="workspace-panel flex min-w-0 flex-col">
      <header className="flex h-11 shrink-0 items-center gap-2 border-b px-3">
        <div className="min-w-0 flex-1">
          {file && (
            <PathSelect
              label="World document"
              paths={files}
              value={file.path}
              onChange={setSelected}
            />
          )}
        </div>
        <Tabs
          value={version}
          onValueChange={(v) => {
            setVersion(v);
            setSelected("");
          }}
        >
          <TabsList aria-label="World version" className="workspace-tabs gap-3">
            <TabsTrigger value="completed">Written</TabsTrigger>
            <TabsTrigger value="starting">Starting point</TabsTrigger>
          </TabsList>
        </Tabs>
      </header>
      <ScrollArea className="min-h-0 flex-1">
        <div className="mx-auto max-w-[72ch] px-6 py-4 sm:px-9">
          {!file && (
            <p className="mb-5 text-sm text-muted-foreground">
              No documents in this version. Here is the real opening request.
            </p>
          )}
          <Prose text={file?.text ?? pair.opening.text} />
        </div>
      </ScrollArea>
    </section>
  );
}

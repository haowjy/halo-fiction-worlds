import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { Compare } from "./Compare";
import { CoWrite } from "./CoWrite";
import { usePair } from "./data";
import { Disclosure, FileText, PathSelect, Prose } from "./parts";
import { humanize } from "./summary";
import type { Mode, Pair, Task } from "./types";

function Opening({ pair }: { pair: Pair }) {
  const [expanded, setExpanded] = useState(false);
  const text = pair.opening.text;
  const long = text.length > 420 || text.split("\n").length > 5;
  return (
    <section aria-label="Opening request" className="mt-4">
      <header className="mb-1.5 flex flex-wrap items-baseline gap-x-2 text-sm">
        <span className="font-semibold">{pair.opening.name}</span>
        <span className="text-muted-foreground">
          {pair.opening.model ? "Model" : "Simulated speaker"} · Opening, shared by both runs
        </span>
        {pair.opening.privateTo.length > 0 && (
          <span className="text-muted-foreground">
            Private to: {pair.opening.privateTo.join(", ")}
          </span>
        )}
      </header>
      <Prose text={text} className={cn(long && !expanded && "line-clamp-5")} />
      {long && (
        <Button
          variant="link"
          size="sm"
          className="h-auto px-0 py-1"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Show less" : "Show the full opening"}
        </Button>
      )}
    </section>
  );
}

function StartingFiles({ pair }: { pair: Pair }) {
  const [selected, setSelected] = useState(pair.files[0]?.path ?? "");
  const file = pair.files.find((f) => f.path === selected) ?? pair.files[0];
  return (
    <div className="mt-2">
      <Disclosure title={`Starting files (${pair.files.length})`}>
        <p className="mb-2 text-sm text-muted-foreground">
          These are this task's inputs, not earlier model outputs.
        </p>
        {file ? (
          <div className="space-y-3">
            <PathSelect
              label="Starting file"
              paths={pair.files.map((f) => ({ path: f.path }))}
              value={file.path}
              onChange={setSelected}
            />
            <FileText text={file.text} />
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">This task has no starting files.</p>
        )}
      </Disclosure>
    </div>
  );
}

export function TaskView({
  task,
  mode,
  onModeChange,
}: {
  task: Task;
  mode: Mode;
  onModeChange: (mode: Mode) => void;
}) {
  const [nonce, setNonce] = useState(0);
  const pair = usePair(task, nonce);

  return (
    <article>
      <p className="flex flex-wrap gap-x-2 text-sm text-muted-foreground">
        <span>{humanize(task.kind)}</span>
        <span aria-hidden>·</span>
        <span>{task.label}</span>
        <span aria-hidden>·</span>
        <span className="path-text">{task.id}</span>
      </p>
      <h2 className="mt-1 font-serif text-2xl leading-snug">{task.title}</h2>

      {pair.status === "loading" && (
        <p role="status" className="py-6 text-sm text-muted-foreground">
          Loading this task…
        </p>
      )}
      {pair.status === "error" && (
        <div role="status" className="py-6 text-sm">
          <p className="text-muted-foreground">{pair.message}</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => setNonce((n) => n + 1)}
          >
            Retry
          </Button>
        </div>
      )}
      {pair.status === "ready" && (
        <>
          <Opening pair={pair.data} />
          <StartingFiles pair={pair.data} />
          <Tabs
            value={mode}
            onValueChange={(v) => onModeChange(v === "cowrite" ? "cowrite" : "compare")}
            className="mt-4"
          >
            <TabsList aria-label="Task mode">
              <TabsTrigger value="compare">Compare</TabsTrigger>
              <TabsTrigger value="cowrite">Co-write</TabsTrigger>
            </TabsList>
            <TabsContent value="compare" className="mt-4">
              <Compare task={task} pair={pair.data} />
            </TabsContent>
            <TabsContent value="cowrite" className="mt-4">
              <CoWrite task={task} pair={pair.data} />
            </TabsContent>
          </Tabs>
        </>
      )}
    </article>
  );
}

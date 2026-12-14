import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Compare } from "./Compare";
import { CoWrite } from "./CoWrite";
import { usePair } from "./data";
import { humanize } from "./summary";
import type { Mode, Task } from "./types";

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
      <Tabs
        value={mode}
        onValueChange={(v) => onModeChange(v === "cowrite" ? "cowrite" : "compare")}
      >
        <header className="mb-3 flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
          <div className="min-w-0">
            <p className="mb-1 text-xs font-medium text-muted-foreground">
              {task.label}{" "}
              <span className="mx-1.5" aria-hidden>
                {" "}
                /{" "}
              </span>{" "}
              {humanize(task.kind)}
            </p>
            <h2 className="font-serif text-[clamp(1.4rem,2vw,2rem)] leading-tight tracking-tight">
              {task.title}
            </h2>
          </div>
          <TabsList aria-label="Task mode" className="workspace-tabs shrink-0">
            <TabsTrigger value="compare">Read conversation</TabsTrigger>
            <TabsTrigger value="cowrite">Co-write live</TabsTrigger>
          </TabsList>
        </header>
        {pair.status === "loading" && (
          <p role="status" className="py-8 text-sm text-muted-foreground">
            Opening this world…
          </p>
        )}
        {pair.status === "error" && (
          <div role="status" className="py-8 text-sm">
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
            <TabsContent value="compare" className="mt-0">
              <Compare task={task} pair={pair.data} />
            </TabsContent>
            <TabsContent value="cowrite" className="mt-0">
              <CoWrite task={task} pair={pair.data} />
            </TabsContent>
          </>
        )}
      </Tabs>
    </article>
  );
}

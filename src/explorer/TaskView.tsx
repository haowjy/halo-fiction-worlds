import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Compare } from "./Compare";
import { CoWrite } from "./CoWrite";
import { usePair } from "./data";
import type { Side, Task } from "./types";

export function TaskView({ task }: { task: Task }) {
  const [nonce, setNonce] = useState(0);
  const [branch, setBranch] = useState<{ side: Side; fresh: boolean } | null>(null);
  const pair = usePair(task, nonce);
  return (
    <article className="task-workspace">
      <header className="flex h-9 shrink-0 items-center gap-3 border-b px-4">
        <h2 className="truncate text-sm font-medium" title={task.title}>
          {task.title}
        </h2>
        <span className="ml-auto shrink-0 text-xs text-muted-foreground">{task.label}</span>
      </header>
      {pair.status === "loading" && (
        <p role="status" className="p-4 text-sm text-muted-foreground">
          Opening this world…
        </p>
      )}
      {pair.status === "error" && (
        <div role="status" className="p-4 text-sm">
          <p>{pair.message}</p>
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
      {pair.status === "ready" &&
        (branch ? (
          <CoWrite
            task={task}
            pair={pair.data}
            side={branch.side}
            fresh={branch.fresh}
            onRecorded={() => setBranch(null)}
          />
        ) : (
          <Compare
            task={task}
            pair={pair.data}
            onContinue={(side, fresh) => setBranch({ side, fresh })}
          />
        ))}
    </article>
  );
}

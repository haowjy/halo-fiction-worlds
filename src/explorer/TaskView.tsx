import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CoWrite } from "./CoWrite";
import { usePair } from "./data";
import type { Task } from "./types";

export function TaskView({ task }: { task: Task }) {
  const [nonce, setNonce] = useState(0);
  const pair = usePair(task, nonce);
  return (
    <article className="task-workspace">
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
      {pair.status === "ready" && <CoWrite task={task} pair={pair.data} />}
    </article>
  );
}

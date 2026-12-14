import { lazy, Suspense } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { Conversation, Outcome, Trace } from "./parts";
import type { Pair, Task } from "./types";

// pi runs only in the browser, so the live panel is loaded there on demand.
const LivePanel = lazy(() => import("@/live/LivePanel"));

function LiveFallback() {
  return <p className="text-sm text-muted-foreground">Loading the live panel…</p>;
}

export function CoWrite({ task, pair }: { task: Task; pair: Pair }) {
  return (
    <div className="grid gap-x-8 gap-y-8 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <section aria-label="Live co-writing" className="min-w-0">
        <ClientOnly fallback={<LiveFallback />}>
          <Suspense fallback={<LiveFallback />}>
            <LivePanel task={task} pair={pair} />
          </Suspense>
        </ClientOnly>
      </section>

      <section aria-label="Recorded checkpoint-5 run" className="min-w-0">
        <h3 className="text-sm font-semibold">Recorded · checkpoint-5 run</h3>
        <p className="mt-1 mb-3 text-sm text-muted-foreground">
          This recording follows the original opening, not live edits.
        </p>
        <div className="mb-4 border-y py-3">
          <Outcome result={task.trained} />
        </div>
        <Conversation episode={pair.trained} truncated={task.trained.truncated} />
        {pair.trace && <Trace trace={pair.trace} episode={pair.trained} />}
      </section>
    </div>
  );
}

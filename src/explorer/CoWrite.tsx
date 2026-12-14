import { lazy, Suspense } from "react";
import { ClientOnly } from "@tanstack/react-router";
import type { Pair, Task } from "./types";

// pi stays browser-only; this workspace owns both the world reader and live sidebar.
const LivePanel = lazy(() => import("@/live/LivePanel"));
function LiveFallback() {
  return (
    <p role="status" className="py-8 text-sm text-muted-foreground">
      Opening your writing workspace…
    </p>
  );
}
export function CoWrite({ task, pair }: { task: Task; pair: Pair }) {
  return (
    <ClientOnly fallback={<LiveFallback />}>
      <Suspense fallback={<LiveFallback />}>
        <LivePanel task={task} pair={pair} />
      </Suspense>
    </ClientOnly>
  );
}

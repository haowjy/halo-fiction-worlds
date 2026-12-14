import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { ChangedFiles, Conversation, Outcome, Scores, ScoresNote, Trace } from "./parts";
import { SIDES, SIDE_LABEL, type Pair, type Side, type Task } from "./types";

export function Compare({ task, pair }: { task: Task; pair: Pair }) {
  const [view, setView] = useState("conversation");
  const [mobileSide, setMobileSide] = useState<Side>("base");

  const columns = (render: (side: Side) => ReactNode) => (
    <div className="grid gap-x-8 gap-y-6 lg:grid-cols-2">
      {SIDES.map((side) => (
        <section
          key={side}
          aria-label={SIDE_LABEL[side].long}
          className={cn("min-w-0", side !== mobileSide && "hidden lg:block")}
        >
          {render(side)}
        </section>
      ))}
    </div>
  );

  return (
    <div>
      <p className="mb-4 text-sm text-muted-foreground">
        Recorded evaluations, not live runs. checkpoint-5 behaves like base Inkling-2-Mini, and the
        Dec 10 baseline used earlier eval settings, so differences between the columns aren't a
        training effect. To run both under the same settings, use{" "}
        <span className="path-text">scripts/writing_assistant/reproduce_eval.sh</span>.
      </p>

      <div className="grid grid-cols-2 gap-x-4 border-y py-3 lg:gap-x-8">
        {SIDES.map((side) => (
          <div key={side} className="min-w-0">
            <h3 className="mb-1.5 text-sm font-semibold">
              <span className="lg:hidden">{SIDE_LABEL[side].short}</span>
              <span className="hidden lg:inline">{SIDE_LABEL[side].long}</span>
            </h3>
            <Outcome result={task[side]} />
          </div>
        ))}
      </div>

      <Tabs value={view} onValueChange={setView} className="mt-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="conversation">Conversation</TabsTrigger>
            <TabsTrigger value="files">Changed files</TabsTrigger>
            <TabsTrigger value="scores">Scores</TabsTrigger>
          </TabsList>
          <div role="group" aria-label="Run shown in detail" className="flex gap-1 lg:hidden">
            {SIDES.map((side) => (
              <Button
                key={side}
                size="sm"
                variant={side === mobileSide ? "default" : "outline"}
                aria-pressed={side === mobileSide}
                onClick={() => setMobileSide(side)}
              >
                {SIDE_LABEL[side].short}
              </Button>
            ))}
          </div>
        </div>

        <TabsContent value="conversation" className="mt-4">
          <p className="mb-4 text-sm text-muted-foreground">
            Each run's messages are shown in its own order, not aligned turn by turn. The opening
            above is shared; simulated author follow-ups can differ between runs, and roleplay
            tasks include characters.
          </p>
          {columns((side) => (
            <>
              <Conversation episode={pair[side]} truncated={task[side].truncated} />
              {side === "trained" && pair.trace && (
                <Trace trace={pair.trace} episode={pair.trained} />
              )}
            </>
          ))}
        </TabsContent>
        <TabsContent value="files" className="mt-4">
          {columns((side) => (
            <ChangedFiles episode={pair[side]} pair={pair} />
          ))}
        </TabsContent>
        <TabsContent value="scores" className="mt-4">
          {columns((side) => (
            <Scores episode={pair[side]} />
          ))}
          <ScoresNote />
        </TabsContent>
      </Tabs>
    </div>
  );
}

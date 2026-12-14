import { useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Disclosure, MessageBlock, Outcome, Scores, ScoresNote, Trace } from "./parts";
import { replayMessages } from "./world";
import { WorldReader } from "./WorldReader";
import { SIDE_LABEL, type Pair, type Side, type Task } from "./types";

export function Compare({ task, pair }: { task: Task; pair: Pair }) {
  const [side, setSide] = useState<Side>("trained");
  const [count, setCount] = useState(2);
  const [view, setView] = useState("conversation");
  const episode = pair[side];
  const total = episode.messages.length + 1;
  const shown = replayMessages(pair.opening, episode.messages, count);
  return (
    <div className="world-chat-grid">
      <WorldReader key={side} pair={pair} side={side} />
      <section
        aria-label="Recorded conversation"
        className="workspace-panel flex min-w-0 flex-col bg-background"
      >
        <header className="border-b px-5 py-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">Conversation</h3>
            <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] text-muted-foreground">
              Recorded
            </span>
          </div>
          <Select
            value={side}
            onValueChange={(v) => {
              setSide(v as Side);
              setCount(2);
            }}
          >
            <SelectTrigger aria-label="Recorded version" className="w-full text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="trained">{SIDE_LABEL.trained.short}</SelectItem>
              <SelectItem value="base">{SIDE_LABEL.base.short}</SelectItem>
            </SelectContent>
          </Select>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Read how the author and AI built this world. Nothing here is live.
          </p>
        </header>
        <Tabs value={view} onValueChange={setView} className="flex min-h-0 flex-1 flex-col gap-0">
          <TabsList className="mx-5 mt-3 self-start" aria-label="Conversation details">
            <TabsTrigger value="conversation">Messages</TabsTrigger>
            <TabsTrigger value="details">Behind the scenes</TabsTrigger>
          </TabsList>
          <TabsContent value="conversation" className="mt-0 flex min-h-0 flex-1 flex-col">
            <ScrollArea className="min-h-0 flex-1">
              <div
                aria-label="Conversation messages"
                className="chat-transcript space-y-5 px-5 py-6"
              >
                {shown.map((message, i) => (
                  <MessageBlock key={`${side}-${i}`} message={message} opening={i === 0} />
                ))}
                {shown.length === total && task[side].truncated && (
                  <p className="text-xs text-caution">
                    This recording ends before the run finished.
                  </p>
                )}
              </div>
            </ScrollArea>
            <footer className="space-y-3 border-t bg-card px-5 py-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  Message {shown.length} of {total}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Restart conversation"
                  onClick={() => setCount(1)}
                >
                  <RotateCcw aria-hidden className="size-3.5" /> Restart
                </Button>
              </div>
              <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  aria-label="Previous message"
                  disabled={shown.length <= 1}
                  onClick={() => setCount((c) => Math.max(1, Math.min(c, total) - 1))}
                >
                  <ChevronLeft aria-hidden />
                </Button>
                <Button
                  size="sm"
                  disabled={shown.length === total}
                  onClick={() => setCount((c) => Math.min(total, c + 1))}
                >
                  {shown.length === total ? "End of conversation" : "Next message"}
                  <ChevronRight aria-hidden />
                </Button>
              </div>
              {shown.length < total && (
                <Button
                  variant="link"
                  size="sm"
                  className="h-auto w-full py-0"
                  onClick={() => setCount(total)}
                >
                  Read the whole conversation
                </Button>
              )}
            </footer>
          </TabsContent>
          <TabsContent value="details" className="mt-0 min-h-0 flex-1">
            <ScrollArea className="h-full">
              <div className="space-y-5 px-5 py-6">
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {SIDE_LABEL[side].long}. These recordings used different evaluation settings;
                  differences are not evidence of a training effect.
                </p>
                <Outcome result={task[side]} />
                <Scores episode={episode} />
                {side === "trained" && pair.trace && <Trace trace={pair.trace} episode={episode} />}
                <Disclosure title="How the evaluation works">
                  <ScoresNote />
                </Disclosure>
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}

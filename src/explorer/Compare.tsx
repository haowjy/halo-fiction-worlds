import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MessageBlock } from "./parts";
import { WorldReader } from "./WorldReader";
import { SIDE_LABEL, type Pair, type Side, type Task } from "./types";

export function Compare({
  pair,
  onContinue,
}: {
  task: Task;
  pair: Pair;
  onContinue: (side: Side, fresh: boolean) => void;
}) {
  const [side, setSide] = useState<Side>("trained");
  const shown = [pair.opening, ...pair[side].messages];
  return (
    <div className="world-chat-grid">
      <WorldReader key={side} pair={pair} side={side} />
      <section aria-label="Recorded conversation" className="workspace-panel flex min-w-0 flex-col">
        <header className="flex h-11 shrink-0 items-center gap-2 border-b px-3">
          <h3 className="text-xs font-medium">Chat</h3>
          <Select value={side} onValueChange={(v) => setSide(v as Side)}>
            <SelectTrigger
              aria-label="Recorded version"
              className="ml-auto h-7 w-auto max-w-[180px] border-0 px-2 text-xs shadow-none"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="trained">{SIDE_LABEL.trained.short}</SelectItem>
              <SelectItem value="base">{SIDE_LABEL.base.short}</SelectItem>
            </SelectContent>
          </Select>
        </header>
        <ScrollArea className="min-h-0 flex-1">
          <div aria-label="Conversation messages" className="chat-transcript space-y-4 px-5 py-4">
            {shown.map((message, i) => (
              <MessageBlock key={`${side}-${i}`} message={message} opening={i === 0} />
            ))}
          </div>
        </ScrollArea>
        <footer className="flex shrink-0 items-center justify-between gap-2 border-t px-3 py-2">
          <Button variant="ghost" size="sm" onClick={() => onContinue(side, true)}>
            Start new
          </Button>
          <Button size="sm" onClick={() => onContinue(side, false)}>
            Continue conversation
          </Button>
        </footer>
      </section>
    </div>
  );
}

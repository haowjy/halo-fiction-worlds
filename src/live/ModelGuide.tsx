import { Info } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function ModelGuide({ seed = false }: { seed?: boolean }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="inline-flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          aria-label={seed ? "About these chats" : "How to switch models"}
        >
          <Info aria-hidden className="size-3" />
          {seed ? "About" : "Model guide"}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 max-w-[calc(100vw-2rem)] space-y-3 text-xs leading-relaxed">
        <h4 className="font-medium">Eval, base & GLM-5.2</h4>
        <dl className="space-y-2">
          <div>
            <dt className="font-medium">Eval · checkpoint-5</dt>
            <dd className="text-muted-foreground">The Halo recording, opened first. Its LoRA update was too small to meaningfully change base Inkling-2-Mini.</dd>
          </div>
          <div>
            <dt className="font-medium">Base · Inkling-2-Mini</dt>
            <dd className="text-muted-foreground">The model without the adapter. The Dec 10 baseline recording used earlier evaluation settings.</dd>
          </div>
          <div>
            <dt className="font-medium">GLM-5.2 · reference</dt>
            <dd className="text-muted-foreground">A separate reference model evaluated on the same held-out tasks, not another Inkling checkpoint. It has no recorded chat here.</dd>
          </div>
        </dl>
        <p className="border-t pt-2 text-muted-foreground">
          Use the chat menu to switch between the eval and base recordings, each with the world it built, or press + for a new chat from the same starting world. New replies use the model in Settings: choose a provider, its exact model ID and your key.
        </p>
        <a
          href="https://huggingface.co/spaces/haowjy/writing-assistant-halo-writeup"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block underline underline-offset-2"
        >
          Read the write-up
        </a>
      </PopoverContent>
    </Popover>
  );
}
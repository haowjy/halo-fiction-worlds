import { Info } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function ModelGuide({ seed = false }: { seed?: boolean }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="inline-flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          aria-label={seed ? "About the eval seed" : "How to switch models"}
        >
          <Info aria-hidden className="size-3" />
          {seed ? "Eval seed" : "Model guide"}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 max-w-[calc(100vw-2rem)] space-y-3 text-xs leading-relaxed">
        <h4 className="font-medium">Eval, base & GLM-5.2</h4>
        <dl className="space-y-2">
          <div>
            <dt className="font-medium">Eval · checkpoint-5</dt>
            <dd className="text-muted-foreground">The Halo recording that seeds this chat. Its LoRA update was too small to meaningfully change base Inkling-2-Mini.</dd>
          </div>
          <div>
            <dt className="font-medium">Base · Inkling-2-Mini</dt>
            <dd className="text-muted-foreground">The model without the adapter. The Dec 10 baseline recording used earlier evaluation settings.</dd>
          </div>
          <div>
            <dt className="font-medium">GLM-5.2 · reference</dt>
            <dd className="text-muted-foreground">A separate reference model evaluated on the same held-out tasks, not another Inkling checkpoint.</dd>
          </div>
        </dl>
        <p className="border-t pt-2 text-muted-foreground">
          For new replies, open Settings, choose your provider and enter its exact model ID and your key. Changing the live model keeps this conversation and its files; it doesn’t switch recorded runs. The eval adapter needs a provider that serves it.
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
import { useId, useState } from "react";
import { ChevronRight, KeyRound } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PRESETS, connectionFor, presetOf, type Connection, type ProviderId } from "./providers";
import { ModelGuide } from "./ModelGuide";

export function ConnectionForm({
  value,
  onChange,
  disabled,
}: {
  value: Connection;
  onChange: (next: Connection) => void;
  disabled: boolean;
}) {
  const id = useId();
  const [advanced, setAdvanced] = useState(false);
  const preset = presetOf(value.provider);
  return (
    <div className="space-y-3">
      <div className="min-w-0 space-y-1.5">
        <Label htmlFor={`${id}-provider`}>Provider</Label>
        <Select
          value={value.provider}
          disabled={disabled}
          onValueChange={(v) => onChange(connectionFor(v as ProviderId))}
        >
          <SelectTrigger id={`${id}-provider`} className="w-full min-w-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PRESETS.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.label.split(" · ")[0]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="min-w-0 space-y-1.5">
        <Label htmlFor={`${id}-key`}>API key</Label>
        <Input
          id={`${id}-key`}
          name="provider-key"
          type="password"
          value={value.key}
          disabled={disabled}
          placeholder={`Paste your ${preset.keyHint.toLowerCase()}…`}
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => onChange({ ...value, key: e.target.value })}
        />
      </div>
      <div className="min-w-0 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor={`${id}-model`}>Model</Label>
          <ModelGuide />
        </div>
        <Input
          id={`${id}-model`}
          name="model"
          value={value.model}
          disabled={disabled}
          placeholder="Enter a model ID…"
          autoComplete="off"
          spellCheck={false}
          className="font-mono text-xs"
          onChange={(e) => onChange({ ...value, model: e.target.value })}
        />
        <p className="text-xs leading-relaxed text-muted-foreground">
          Use the exact model ID from your provider.
        </p>
      </div>
      <Collapsible open={value.provider === "custom" || advanced} onOpenChange={setAdvanced}>
        {value.provider !== "custom" && (
          <CollapsibleTrigger className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
            <ChevronRight aria-hidden className={`size-3 ${advanced ? "rotate-90" : ""}`} />
            Advanced settings
          </CollapsibleTrigger>
        )}
        <CollapsibleContent className="space-y-2 pt-3">
          <Label htmlFor={`${id}-url`}>API base URL</Label>
          <Input
            id={`${id}-url`}
            name="base-url"
            type="url"
            value={value.baseUrl}
            disabled={disabled}
            placeholder="https://…/v1"
            autoComplete="off"
            spellCheck={false}
            className="font-mono text-xs"
            onChange={(e) => onChange({ ...value, baseUrl: e.target.value })}
          />
          <p className="text-xs text-muted-foreground">
            {value.provider === "custom"
              ? "An OpenAI-compatible address on OpenRouter, Hugging Face, Tinker, or OpenAI. Other hosts are not supported by the secure relay."
              : "Already filled in for this provider. Change it only if you use a different endpoint."}
          </p>
        </CollapsibleContent>
      </Collapsible>
      <div className="flex gap-2 text-xs leading-relaxed text-muted-foreground">
        <KeyRound aria-hidden className="mt-0.5 size-3.5 shrink-0" />
        <p>
          Your key is reused until reload, never saved. Requests go through our server to your
          provider. Provider usage charges may apply.
        </p>
      </div>
    </div>
  );
}

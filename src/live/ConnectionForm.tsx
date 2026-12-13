import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PRESETS,
  connectionFor,
  presetOf,
  type Connection,
  type ProviderId,
} from "./providers";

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
  const preset = presetOf(value.provider);
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="min-w-0 space-y-1">
        <Label htmlFor={`${id}-provider`}>Where the model runs</Label>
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
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="min-w-0 space-y-1">
        <Label htmlFor={`${id}-model`}>Model name</Label>
        <Input
          id={`${id}-model`}
          value={value.model}
          disabled={disabled}
          placeholder={preset.modelHint}
          autoComplete="off"
          spellCheck={false}
          className="font-mono text-xs"
          onChange={(e) => onChange({ ...value, model: e.target.value })}
        />
      </div>
      <div className="min-w-0 space-y-1">
        <Label htmlFor={`${id}-url`}>Address</Label>
        <Input
          id={`${id}-url`}
          value={value.baseUrl}
          disabled={disabled}
          placeholder="https://…/v1"
          autoComplete="off"
          spellCheck={false}
          className="font-mono text-xs"
          onChange={(e) => onChange({ ...value, baseUrl: e.target.value })}
        />
      </div>
      <div className="min-w-0 space-y-1">
        <Label htmlFor={`${id}-key`}>Your key</Label>
        <Input
          id={`${id}-key`}
          type="password"
          value={value.key}
          disabled={disabled}
          placeholder={preset.keyHint}
          autoComplete="off"
          spellCheck={false}
          className="font-mono text-xs"
          onChange={(e) => onChange({ ...value, key: e.target.value })}
        />
      </div>
      {preset.note && (
        <p role="note" className="text-xs text-muted-foreground sm:col-span-2">
          {preset.note}
        </p>
      )}
      <p className="text-xs text-muted-foreground sm:col-span-2">
        Your key is kept only in this browser tab's memory. It is never saved and is gone when
        you reload.{" "}
        {value.provider === "tinker"
          ? "It is sent to Tinker through this site's relay."
          : "It is sent only to the address above."}
      </p>
    </div>
  );
}

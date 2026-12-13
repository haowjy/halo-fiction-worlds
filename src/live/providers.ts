import type { Api, Model } from "@mariozechner/pi-ai";
import { TINKER_BASE_HEADER, TINKER_RELAY_PATH } from "./relay";

export type ProviderId = "openrouter" | "huggingface" | "tinker" | "anthropic" | "openai" | "custom";

export type Preset = {
  id: ProviderId;
  label: string;
  api: "openai-completions" | "anthropic-messages";
  baseUrl: string;
  defaultModel: string;
  modelHint: string;
  keyHint: string;
  /** True when the preset is meant for base Inkling-2-Mini. */
  inkling: boolean;
  /** Conservative request shape for servers pi cannot recognise by address. */
  plainCompat: boolean;
  /** Shown in the form when something about this service is worth knowing. */
  note?: string;
};

export const PRESETS: readonly Preset[] = [
  {
    id: "openrouter",
    label: "OpenRouter · Inkling-2-Mini",
    api: "openai-completions",
    baseUrl: "https://openrouter.ai/api/v1",
    defaultModel: "",
    modelHint: "The Inkling-2-Mini model name on OpenRouter",
    keyHint: "OpenRouter key",
    inkling: true,
    plainCompat: false,
  },
  {
    id: "huggingface",
    label: "Hugging Face · Inkling-2-Mini",
    api: "openai-completions",
    baseUrl: "https://router.huggingface.co/v1",
    defaultModel: "",
    modelHint: "The Inkling-2-Mini model name on Hugging Face",
    keyHint: "Hugging Face token",
    inkling: true,
    plainCompat: true,
  },
  {
    id: "tinker",
    label: "Tinker · Inkling-2-Mini",
    api: "openai-completions",
    baseUrl: "https://tinker.thinkingmachines.dev/services/tinker-prod/oai/api/v1",
    defaultModel: "",
    modelHint: "The Inkling-2-Mini model value for this Tinker address",
    keyHint: "Tinker key",
    inkling: true,
    plainCompat: true,
    note: "Tinker does not accept requests sent straight from a web page, so these runs pass through this site's relay. Your key is forwarded to Tinker and never saved.",
  },
  {
    id: "anthropic",
    label: "Anthropic · Claude",
    api: "anthropic-messages",
    baseUrl: "https://api.anthropic.com",
    defaultModel: "claude-sonnet-4-5",
    modelHint: "A Claude model name",
    keyHint: "Anthropic key",
    inkling: false,
    plainCompat: false,
  },
  {
    id: "openai",
    label: "OpenAI · GPT",
    api: "openai-completions",
    baseUrl: "https://api.openai.com/v1",
    defaultModel: "gpt-4.1-mini",
    modelHint: "A GPT model name",
    keyHint: "OpenAI key",
    inkling: false,
    plainCompat: false,
  },
  {
    id: "custom",
    label: "Custom · OpenAI-compatible",
    api: "openai-completions",
    baseUrl: "",
    defaultModel: "",
    modelHint: "The model name this address expects",
    keyHint: "Key for this address",
    inkling: false,
    plainCompat: true,
  },
];

export type Connection = { provider: ProviderId; baseUrl: string; model: string; key: string };

export function presetOf(id: ProviderId): Preset {
  return PRESETS.find((p) => p.id === id) ?? (PRESETS[0] as Preset);
}

export function connectionFor(id: ProviderId, key = ""): Connection {
  const preset = presetOf(id);
  return { provider: id, baseUrl: preset.baseUrl, model: preset.defaultModel, key };
}

/** What is still missing before a live run can start, or null when ready. */
export function connectionProblem(c: Connection): string | null {
  if (c.baseUrl.trim() === "") return "Add the address of the model service.";
  if (!/^https?:\/\//.test(c.baseUrl.trim())) return "The address must start with https://.";
  if (c.model.trim() === "") return "Add the model name.";
  if (c.key.trim() === "") return "Paste your key.";
  return null;
}

export function modelLabel(c: Connection): string {
  const model = c.model.trim();
  if (model === "") return "no model chosen";
  return presetOf(c.provider).inkling ? `Base Inkling-2-Mini (${model})` : model;
}

export function buildModel(c: Connection): Model<Api> {
  const preset = presetOf(c.provider);
  // Called only from the browser, when a run starts.
  const viaRelay = c.provider === "tinker";
  const model: Model<Api> = {
    id: c.model.trim(),
    name: c.model.trim(),
    api: preset.api,
    provider: c.provider,
    baseUrl: viaRelay
      ? `${window.location.origin}${TINKER_RELAY_PATH}`
      : c.baseUrl.trim().replace(/\/+$/, ""),
    ...(viaRelay ? { headers: { [TINKER_BASE_HEADER]: c.baseUrl.trim() } } : {}),
    reasoning: false,
    input: ["text"],
    cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
    contextWindow: 65_000,
    maxTokens: 8_192,
  };
  if (preset.plainCompat) {
    const plain: Model<"openai-completions"> = {
      ...(model as Model<"openai-completions">),
      compat: {
        supportsStore: false,
        supportsDeveloperRole: false,
        supportsReasoningEffort: false,
        supportsUsageInStreaming: false,
        supportsStrictMode: false,
        maxTokensField: "max_tokens",
      },
    };
    return plain;
  }
  return model;
}

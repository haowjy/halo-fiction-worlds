/** Path of the app's own relay for Tinker, which refuses requests sent straight from a web page. */
export const TINKER_RELAY_PATH = "/api/tinker";
export const TINKER_BASE_HEADER = "x-tinker-base";
export const TINKER_DEFAULT_BASE =
  "https://tinker.thinkingmachines.dev/services/tinker-prod/oai/api/v1";
const TINKER_HOST = "tinker.thinkingmachines.dev";

export const MODEL_BASE_HEADER = "x-model-base";
const PROVIDER_HOSTS: Record<string, readonly string[]> = {
  openrouter: ["openrouter.ai"],
  huggingface: ["router.huggingface.co", "api-inference.huggingface.co"],
  tinker: [TINKER_HOST],
  anthropic: ["api.anthropic.com"],
  openai: ["api.openai.com"],
  custom: ["openrouter.ai", "router.huggingface.co", TINKER_HOST, "api.openai.com"],
};
export function modelUpstream(
  provider: string,
  base: string | null,
  endpoint: string,
): string | null {
  if (!["chat/completions", "v1/messages", "messages"].includes(endpoint)) return null;
  try {
    const url = new URL(base ?? "");
    if (
      url.protocol !== "https:" ||
      url.port ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      !PROVIDER_HOSTS[provider]?.includes(url.hostname)
    )
      return null;
    return `${url.origin}${url.pathname.replace(/\/+$/, "")}/${endpoint}`;
  } catch {
    return null;
  }
}

/**
 * The only address the relay may forward to: a chat completions endpoint on
 * Tinker's own host. Returns null for anything else, so the relay cannot be
 * used to reach other servers.
 */
export function tinkerUpstream(base: string | null): string | null {
  let url: URL;
  try {
    url = new URL((base ?? "").trim() || TINKER_DEFAULT_BASE);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.hostname !== TINKER_HOST) return null;
  if (url.port !== "" || url.username !== "" || url.password !== "") return null;
  return `${url.origin}${url.pathname.replace(/\/+$/, "")}/chat/completions`;
}

import type { AgentMessage } from "@mariozechner/pi-agent-core";
import type { Message as ProviderMessage } from "@mariozechner/pi-ai";
import { completedFiles } from "@/explorer/world";
import type { Message, Pair, Side } from "@/explorer/types";

export type RecordedMessage = { role: "recorded"; message: Message; timestamp: number };
declare module "@mariozechner/pi-agent-core" {
  interface CustomAgentMessages {
    recorded: RecordedMessage;
  }
}

export function branchSeed(pair: Pair, side: Side, fresh: boolean) {
  return {
    files: fresh ? pair.files : completedFiles(pair.files, pair[side].changes),
    messages: fresh
      ? []
      : [pair.opening, ...pair[side].messages].map((message): RecordedMessage => ({
          role: "recorded",
          message,
          timestamp: 0,
        })),
  };
}

/** Recorded DTOs retain their identity in the UI. Only the provider adapter requires metadata. */
export function providerHistory(messages: AgentMessage[]): ProviderMessage[] {
  return messages.map((message) => {
    if (message.role !== "recorded") return message;
    if (!message.message.model)
      return { role: "user", content: message.message.text, timestamp: 0 };
    return {
      role: "assistant",
      content: [{ type: "text", text: message.message.text }],
      api: "openai-completions",
      provider: "recorded",
      model: "recorded",
      timestamp: 0,
      stopReason: "stop",
      // Unavailable usage is adapter-only, never displayed as a recorded score or token count.
      usage: {
        input: 0,
        output: 0,
        cacheRead: 0,
        cacheWrite: 0,
        totalTokens: 0,
        cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
      },
    };
  });
}

/** A chat is one recorded run ("trained" | "base") or a visitor's own "new-<id>" chat. */
export type ChatId = string;
export const NEW_CHAT_PREFIX = "new-";
export function chatSide(chat: ChatId): Side | null {
  return chat === "trained" || chat === "base" ? chat : null;
}
/** The eval chat keeps the bare task slug so work saved before chats existed still opens. */
export function chatKey(slug: string, chat: ChatId): string {
  return chat === "trained" ? slug : `${slug}__${chat}`;
}
/** Own chats for one task, oldest first, from saved keys plus ones not saved yet. */
export function ownChats(slug: string, keys: readonly string[], unsaved: readonly ChatId[]): ChatId[] {
  const prefix = `${slug}__${NEW_CHAT_PREFIX}`;
  const saved = keys.filter((key) => key.startsWith(prefix)).map((key) => key.slice(slug.length + 2));
  return [...new Set([...saved, ...unsaved])].sort();
}

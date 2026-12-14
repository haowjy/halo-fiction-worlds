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

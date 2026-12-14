import { useCallback, useEffect, useRef, useState } from "react";
import { Agent, type AgentMessage } from "@mariozechner/pi-agent-core";
import { buildModel, type Connection } from "./providers";
import { createTools } from "./tools";
import { providerHistory } from "./conversation";
import type { Workspace } from "./workspace";

/** Model calls allowed for one author message, so a looping model stops by itself. */
export const MAX_MODEL_CALLS = 24;

export type AgentSnapshot = {
  messages: AgentMessage[];
  streaming: AgentMessage | undefined;
  running: boolean;
  runningTools: string[];
  notice: string | null;
};

const EMPTY: AgentSnapshot = {
  messages: [],
  streaming: undefined,
  running: false,
  runningTools: [],
  notice: null,
};

export function useAgent(
  workspace: Workspace,
  systemPrompt: string,
  initialMessages: AgentMessage[],
) {
  const agentRef = useRef<Agent | null>(null);
  // The visitor's key is kept in memory only and handed to pi per request.
  const keyRef = useRef("");
  const [snapshot, setSnapshot] = useState<AgentSnapshot>({ ...EMPTY, messages: initialMessages });

  useEffect(() => {
    const agent = new Agent({
      initialState: {
        systemPrompt,
        messages: initialMessages,
        tools: createTools(workspace),
        thinkingLevel: "off",
      },
      convertToLlm: providerHistory,
      getApiKey: () => keyRef.current || undefined,
      toolExecution: "sequential",
    });
    agentRef.current = agent;
    setSnapshot({ ...EMPTY, messages: initialMessages });
    let calls = 0;
    let notice: string | null = null;

    const unsubscribe = agent.subscribe((event) => {
      if (event.type === "agent_start") {
        calls = 0;
        notice = null;
      }
      if (event.type === "turn_start") {
        calls += 1;
        if (calls > MAX_MODEL_CALLS) {
          notice = `Stopped after ${MAX_MODEL_CALLS} model calls for one message.`;
          agent.abort();
        }
      }
      setSnapshot({
        messages: [...agent.state.messages],
        streaming: agent.state.streamingMessage,
        running: event.type !== "agent_end",
        runningTools: [...agent.state.pendingToolCalls],
        notice,
      });
    });

    return () => {
      unsubscribe();
      agent.abort();
      agentRef.current = null;
    };
  }, [workspace, systemPrompt, initialMessages]);

  const send = useCallback((text: string, connection: Connection) => {
    const agent = agentRef.current;
    if (!agent || agent.state.isStreaming) return;
    keyRef.current = connection.key.trim();
    agent.state.model = buildModel(connection);
    agent.prompt(text).catch((err: unknown) => {
      setSnapshot((s) => ({
        ...s,
        running: false,
        notice: err instanceof Error ? err.message : "The run could not start.",
      }));
    });
  }, []);

  const stop = useCallback(() => agentRef.current?.abort(), []);

  const clear = useCallback((messages: AgentMessage[] = []) => {
    const agent = agentRef.current;
    if (!agent) return;
    agent.abort();
    agent.reset();
    agent.state.messages = messages;
    setSnapshot({ ...EMPTY, messages });
  }, []);

  return { snapshot, send, stop, clear };
}

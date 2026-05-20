export type OpenCodeEvent =
  | { type: "status"; label: string }
  | { type: "text_delta"; delta: string }
  | { type: "tool_use"; id: string; name: string; input: unknown }
  | { type: "tool_result"; toolUseId: string; content: string; isError: boolean }
  | { type: "usage"; input_tokens?: number; output_tokens?: number; thought_tokens?: number }
  | { type: "error"; message: string }
  | { type: "done" };

interface ToolUseState {
  input: string;
}

interface ParserState {
  buffer: string;
  toolUses: Map<string, ToolUseState>;
}

export function createOpenCodeParser(onEvent: (event: OpenCodeEvent) => void) {
  const state: ParserState = { buffer: "", toolUses: new Map() };

  function feed(chunk: string): void {
    state.buffer += chunk;
    let nl: number;
    while ((nl = state.buffer.indexOf("\n")) !== -1) {
      const line = state.buffer.slice(0, nl).trim();
      state.buffer = state.buffer.slice(nl + 1);
      if (!line) continue;
      try {
        const obj = JSON.parse(line);
        handleObject(obj);
      } catch {
        // malformed line, skip
      }
    }
  }

  function flush(): void {
    const rem = state.buffer.trim();
    state.buffer = "";
    if (!rem) return;
    try {
      handleObject(JSON.parse(rem));
    } catch { /* skip */ }
  }

  function handleObject(obj: unknown): void {
    if (!obj || typeof obj !== "object") return;
    const o = obj as Record<string, unknown>;
    const part = (o.part && typeof o.part === "object") ? o.part as Record<string, unknown> : {};

    if (o.type === "step_start") {
      onEvent({ type: "status", label: "running" });
      return;
    }

    if (o.type === "text" && typeof part.text === "string" && part.text.length > 0) {
      onEvent({ type: "text_delta", delta: part.text });
      return;
    }

    if (o.type === "tool_use" && typeof part.tool === "string" && typeof part.callID === "string") {
      const statePart = (part.state && typeof part.state === "object") ? part.state as Record<string, unknown> : null;
      const key = `${o.sessionID || "session"}:${part.callID}`;
      if (!state.toolUses.has(key)) {
        state.toolUses.set(key, { input: typeof statePart?.input === "string" ? statePart.input : "" });
        onEvent({
          type: "tool_use",
          id: part.callID,
          name: part.tool,
          input: safeParseJson(statePart?.input as string),
        });
      }
      if (statePart?.status === "completed") {
        onEvent({
          type: "tool_result",
          toolUseId: part.callID,
          content: stringifyContent(statePart.output),
          isError: false,
        });
      }
      return;
    }

    if (o.type === "step_finish") {
      const tokens = part.tokens as Record<string, unknown> | undefined;
      if (tokens) {
        onEvent({
          type: "usage",
          input_tokens: typeof tokens.input === "number" ? tokens.input : undefined,
          output_tokens: typeof tokens.output === "number" ? tokens.output : undefined,
          thought_tokens: typeof tokens.reasoning === "number" ? tokens.reasoning : undefined,
        });
      }
      onEvent({ type: "done" });
      return;
    }

    if (o.type === "error") {
      const msg = typeof o.message === "string" ? o.message : JSON.stringify(o);
      onEvent({ type: "error", message: msg });
    }
  }

  function safeParseJson(value: unknown): unknown {
    if (typeof value === "string") {
      try { return JSON.parse(value); } catch { return value; }
    }
    return value;
  }

  function stringifyContent(value: unknown): string {
    if (typeof value === "string") return value;
    if (value == null) return "";
    try { return JSON.stringify(value); } catch { return String(value); }
  }

  return { feed, flush };
}

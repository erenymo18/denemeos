import { NextRequest } from "next/server";
import { spawnAgent } from "@/lib/impeccable/spawn-agent";
import { createOpenCodeParser } from "@/lib/impeccable/opencode-parser";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { agentId, prompt, model, cwd } = body as {
    agentId: string;
    prompt: string;
    model?: string;
    cwd?: string;
  };

  if (!agentId || !prompt) {
    return new Response(JSON.stringify({ error: "agentId and prompt required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const extraArgs: string[] = [];
  if (agentId === "opencode") {
    const attachUrl = process.env.OPENCODE_ATTACH_URL;
    const attachUser = process.env.OPENCODE_ATTACH_USER || "opencode";
    const attachPass = process.env.OPENCODE_ATTACH_PASSWORD;
    if (attachUrl && attachPass) {
      extraArgs.push("--attach", attachUrl, "-p", attachPass, "-u", attachUser);
    }
  }

  let child: ReturnType<typeof spawnAgent>["child"];
  try {
    const result = spawnAgent({ agentId, prompt, cwd, model, extraArgs });
    child = result.child;
  } catch (err) {
    return new Response(JSON.stringify({ error: `Spawn failed: ${err}` }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      function sendSSE(event: string, data: unknown) {
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
        );
      }

      let accumulatedText = "";

      if (agentId === "opencode") {
        const parser = createOpenCodeParser((ev) => {
          if (ev.type === "text_delta") {
            accumulatedText += ev.delta;
            sendSSE("text_delta", { delta: ev.delta });
          } else if (ev.type === "status") {
            sendSSE("status", { label: ev.label });
          } else if (ev.type === "usage") {
            sendSSE("usage", ev);
          } else if (ev.type === "done") {
            sendSSE("complete", { text: accumulatedText });
            controller.close();
          } else if (ev.type === "error") {
            sendSSE("error", { message: ev.message });
            controller.close();
          }
        });

        child.stdout?.on("data", (chunk: Buffer) => {
          parser.feed(chunk.toString("utf8"));
        });
        child.stdout?.on("end", () => {
          parser.flush();
        });
      } else {
        child.stdout?.on("data", (chunk: Buffer) => {
          const text = chunk.toString("utf8");
          accumulatedText += text;
          sendSSE("text_delta", { delta: text });
        });
      }

      child.stderr?.on("data", (chunk: Buffer) => {
        sendSSE("stderr", { chunk: chunk.toString("utf8") });
      });

      child.on("close", (code) => {
        if (code !== 0) {
          sendSSE("error", { message: `Agent exited with code ${code}` });
        }
        controller.close();
      });

      child.on("error", (err) => {
        sendSSE("error", { message: err.message });
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

import { useState, useEffect, useCallback } from "react";
import { useSettingsStore } from "@/store/settings-store";
import type { AgentInfo } from "@/lib/impeccable/agent-defs";

interface SelectedElement {
  id: string;
  label: string;
  classes: string;
  tag: string;
  text: string;
  outerHTML: string;
}

export function useImpeccableSession() {
  const agentId = useSettingsStore((s) => s.impeccable.agentId);
  const setImpeccable = useSettingsStore((s) => s.setImpeccable);

  const [pickMode, setPickMode] = useState(false);
  const [selectedElement, setSelectedElement] = useState<SelectedElement | null>(null);
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [generatedText, setGeneratedText] = useState("");
  const [variants, setVariants] = useState<string[]>([]);
  const [activeVariant, setActiveVariant] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [agents, setAgents] = useState<AgentInfo[]>([]);

  useEffect(() => {
    fetch("/api/design/agents")
      .then((r) => r.json())
      .then((data) => setAgents(data.agents ?? []))
      .catch(() => setAgents([]));
  }, []);

  useEffect(() => {
    const btn = document.getElementById("impeccable-live-pick-toggle");
    if (!btn) return;

    function sync() {
      setPickMode(btn?.getAttribute("data-active") === "true");
    }

    const observer = new MutationObserver(sync);
    observer.observe(btn, { attributes: true, attributeFilter: ["data-active"] });
    sync();

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!pickMode) return;

    const interval = setInterval(() => {
      const el = (window as any).__AIOS_LIVE__?.getCurrentElement?.();
      if (el) {
        setSelectedElement({
          id: el.id || "",
          label: el.label || `${el.tag}${el.classes ? "." + el.classes.split(" ").slice(0, 2).join(".") : ""}`,
          classes: el.classes || "",
          tag: el.tag || "",
          text: (el.text || "").slice(0, 80),
          outerHTML: el.outerHTML || "",
        });
      }
    }, 300);

    return () => clearInterval(interval);
  }, [pickMode]);

  const handlePick = useCallback(() => {
    (window as any).__AIOS_LIVE__?.pick?.();
  }, []);

  const handleSetAgent = useCallback((id: string) => {
    setImpeccable({ agentId: id });
  }, [setImpeccable]);

  const handleGenerate = useCallback(async () => {
    if (!selectedElement || !prompt.trim()) return;

    setGenerating(true);
    setError(null);
    setGeneratedText("");
    setVariants([]);

    try {
      const res = await fetch("/api/design/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentId,
          prompt: buildGeneratePrompt(selectedElement, prompt),
          cwd: process.cwd(),
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || `HTTP ${res.status}`);
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No response body");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          if (line.startsWith("event: ")) {
            const event = line.slice(7);
            const nextLine = lines[i + 1];
            if (nextLine?.startsWith("data: ")) {
              try {
                const data = JSON.parse(nextLine.slice(6));
                if (event === "text_delta" && data.delta) {
                  setGeneratedText((prev) => prev + data.delta);
                } else if (event === "error" && data.message) {
                  setError(data.message);
                } else if (event === "complete") {
                  const parsed = parseVariants(data.text);
                  setVariants(parsed);
                }
              } catch { /* skip parse errors */ }
            }
          }
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setGenerating(false);
    }
  }, [agentId, selectedElement, prompt]);

  const handleAccept = useCallback(async () => {
    if (variants.length === 0) return;

    try {
      const res = await fetch("/api/design/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedElement?.id || "session",
          variant: activeVariant + 1,
          cwd: process.cwd(),
        }),
      });

      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        setVariants([]);
        setGeneratedText("");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [variants, activeVariant, selectedElement]);

  return {
    pickMode,
    selectedElement,
    prompt,
    generating,
    generatedText,
    variants,
    activeVariant,
    error,
    agents,
    setPrompt,
    setActiveVariant,
    handlePick,
    handleGenerate,
    handleAccept,
    handleSetAgent,
  };
}

function buildGeneratePrompt(element: SelectedElement, userPrompt: string): string {
  return `You are helping with a UI design task. The user has selected this element:

\`\`\`html
${element.outerHTML}
\`\`\`

Tag: ${element.tag}
Classes: ${element.classes}
Text: ${element.text}

The user wants: ${userPrompt}

Generate 3 variant JSX implementations. Each variant should be wrapped in:
\`\`\`jsx
<div data-impeccable-variant="N">
  {/* variant content */}
</div>
\`\`\`

Where N is 1, 2, or 3. Only output the variants, nothing else.`;
}

function parseVariants(text: string): string[] {
  const regex = /<div\s+data-impeccable-variant="(\d+)">([\s\S]*?)<\/div>/g;
  const variants: string[] = [];
  let match;
  while ((match = regex.exec(text)) !== null) {
    variants.push(match[2].trim());
  }
  if (variants.length === 0 && text.trim()) {
    variants.push(text.trim());
  }
  return variants;
}

"use client";

import { useState, useCallback, useEffect } from "react";
import { useSettingsStore } from "@/store/settings-store";
import type { ImpeccableSelectedElement } from "@/store/settings-store";
import type { SelectedElementData } from "./ImpeccableLiveProvider";

export interface AgentInfo {
  id: string;
  name: string;
  available: boolean;
}

const AGENTS: AgentInfo[] = [
  { id: "minimax", name: "MiniMax M2.7", available: true },
  { id: "deepseek", name: "DeepSeek", available: true },
  { id: "moonshot-k26", name: "Moonshot K26", available: true },
];

export function useImpeccableSession() {
  const { pickMode, selectedElement, userPrompt, generating, variants, profile } =
    useSettingsStore((s) => s.impeccable);
  const setImpeccable = useSettingsStore((s) => s.setImpeccable);

  const [generatedText, setGeneratedText] = useState("");
  const [activeVariant, setActiveVariant] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Subscribe to live.js element-selected events
  useEffect(() => {
    if (!pickMode) return;
    const bridge = window.__AIOS_LIVE__;
    if (!bridge) return;
    const unsub = bridge.onElementSelected((data: SelectedElementData) => {
      const el: ImpeccableSelectedElement = {
        outerHTML: data.outerHTML,
        selector: data.selector,
        tag: data.tag,
        classes: data.classes,
        id: data.id,
        label: data.label,
      };
      setImpeccable({ selectedElement: el, pickMode: false });
    });
    return unsub;
  }, [pickMode, setImpeccable]);

  const setPrompt = useCallback(
    (p: string) => setImpeccable({ userPrompt: p }),
    [setImpeccable]
  );

  const handlePick = useCallback(() => {
    const next = !pickMode;
    setImpeccable({ pickMode: next });
    // Trigger live.js picker engine
    if (next) {
      window.__AIOS_LIVE__?.pick();
    }
  }, [pickMode, setImpeccable]);

  const handleGenerate = useCallback(async () => {
    if (!selectedElement || !userPrompt.trim()) return;
    setError(null);
    setGeneratedText("");
    setImpeccable({ generating: true, variants: [] });

    try {
      const res = await fetch("/api/design/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          elementHtml: selectedElement.outerHTML,
          selector: selectedElement.selector,
          tag: selectedElement.tag,
          classes: selectedElement.classes,
          id: selectedElement.id,
          prompt: userPrompt,
          profile,
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error(`Server error: ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const evt = JSON.parse(line.slice(6));
              if (evt.type === "text_delta") {
                fullText += evt.text;
                setGeneratedText(fullText);
              }
            } catch {
              // non-JSON line
            }
          }
        }
      }

      // Parse variants from fullText (Phase 4 will do real parsing)
      setImpeccable({ generating: false });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed");
      setImpeccable({ generating: false });
    }
  }, [selectedElement, userPrompt, profile, setImpeccable]);

  const handleAccept = useCallback(async () => {
    if (!variants[activeVariant]) return;
    try {
      await fetch("/api/design/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantId: activeVariant + 1 }),
      });
      setImpeccable({ variants: [], selectedElement: null, userPrompt: "" });
      setGeneratedText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Accept failed");
    }
  }, [variants, activeVariant, setImpeccable]);

  const handleSetAgent = useCallback(
    (id: string) => setImpeccable({ profile: id }),
    [setImpeccable]
  );

  return {
    pickMode,
    selectedElement,
    prompt: userPrompt,
    generating,
    generatedText,
    variants,
    activeVariant,
    error,
    agents: AGENTS,
    setPrompt,
    setActiveVariant,
    handlePick,
    handleGenerate,
    handleAccept,
    handleSetAgent,
  };
}

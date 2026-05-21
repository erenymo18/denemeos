"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Paintbrush, Crosshair, X, Loader2, Check, Sparkles, Search } from "lucide-react";
import { useSettingsStore, type DockPosition } from "@/store/settings-store";
import { useWindowStore } from "@/store/window-store";
import { NavZone } from "./NavZone";
import { TransformButton } from "./TransformButton";
import type { AgentInfo } from "@/lib/impeccable/agent-defs";

interface SelectedElement {
  id: string;
  label: string;
  classes: string;
  tag: string;
  text: string;
  outerHTML: string;
}

export function Dock() {
  const position = useSettingsStore((s) => s.dock.position);
  const isHorizontal = position === "bottom" || position === "top";
  const posStyle = getDockPositionStyle(position);
  const bringSpaceToFront = useWindowStore((s) => s.bringSpaceToFront);

  const panelOpen = useSettingsStore((s) => s.impeccable.panelOpen);
  const agentId = useSettingsStore((s) => s.impeccable.agentId);
  const setImpeccable = useSettingsStore((s) => s.setImpeccable);

  const [expanded, setExpanded] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [persona, setPersona] = useState<"wizard" | "robot">("robot");

  // Impeccable session state
  const [pickMode, setPickMode] = useState(false);
  const [selectedElement, setSelectedElement] = useState<SelectedElement | null>(null);
  const [generating, setGenerating] = useState(false);
  const [generatedText, setGeneratedText] = useState("");
  const [variants, setVariants] = useState<string[]>([]);
  const [activeVariant, setActiveVariant] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [agents, setAgents] = useState<AgentInfo[]>([]);

  // Fetch agents on mount
  useEffect(() => {
    fetch("/api/design/agents")
      .then((r) => r.json())
      .then((data) => setAgents(data.agents ?? []))
      .catch(() => setAgents([]));
  }, []);

  // Sync pick mode from live.js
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

  // Poll for selected element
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
          prompt: buildPrompt(selectedElement, prompt),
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
          if (lines[i].startsWith("event: ")) {
            const event = lines[i].slice(7);
            const dataLine = lines[i + 1];
            if (dataLine?.startsWith("data: ")) {
              try {
                const data = JSON.parse(dataLine.slice(6));
                if (event === "text_delta" && data.delta) {
                  setGeneratedText((prev) => prev + data.delta);
                } else if (event === "error" && data.message) {
                  setError(data.message);
                } else if (event === "complete") {
                  setVariants(parseVariants(data.text));
                }
              } catch { /* skip */ }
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
      if (data.error) setError(data.error);
      else { setVariants([]); setGeneratedText(""); }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [variants, activeVariant, selectedElement]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    bringSpaceToFront("genesis");
    setPrompt("");
    setExpanded(false);
  };

  return (
    <nav
      className="app-dock-capsule"
      aria-label="Application dock"
      style={{
        position: "fixed",
        ...posStyle,
        zIndex: 900,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
      } as React.CSSProperties}
    >
      {/* Impeccable Panel — expands above dock */}
      <AnimatePresence>
        {panelOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            style={{
              width: 380,
              background: "rgba(11, 11, 18, 0.92)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              borderRadius: "var(--radius-xl)",
              boxShadow: "0 16px 48px rgba(0, 0, 0, 0.5)",
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <div style={{
              padding: "8px 12px",
              borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}>
              <Paintbrush size={12} style={{ color: "var(--accent-start)" }} />
              <span style={{
                flex: 1,
                fontSize: 10,
                fontWeight: 600,
                fontFamily: "var(--font-mono)",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "var(--text-primary)",
              }}>
                Impeccable
              </span>
              <select
                value={agentId}
                onChange={(e) => setImpeccable({ agentId: e.target.value })}
                style={{
                  background: "rgba(255, 255, 255, 0.06)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  borderRadius: 4,
                  padding: "1px 4px",
                  fontSize: 10,
                  color: "var(--text-secondary)",
                  fontFamily: "var(--font-mono)",
                }}
              >
                {agents.map((a) => (
                  <option key={a.id} value={a.id} disabled={!a.available}>
                    {a.name}{a.available ? "" : " (not installed)"}
                  </option>
                ))}
              </select>
              <button
                onClick={() => setImpeccable({ panelOpen: false })}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--text-tertiary)",
                  cursor: "pointer",
                  padding: 2,
                }}
              >
                <X size={12} />
              </button>
            </div>

            {/* Body */}
            <div style={{ padding: 10, maxHeight: 340, overflow: "auto" }}>
              {/* Pick row */}
              <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
                <button
                  onClick={handlePick}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    padding: "4px 10px",
                    borderRadius: "var(--radius-full)",
                    border: "1px solid",
                    borderColor: pickMode ? "rgba(120, 102, 255, 0.5)" : "rgba(255, 255, 255, 0.08)",
                    background: pickMode ? "rgba(120, 102, 255, 0.15)" : "rgba(255, 255, 255, 0.04)",
                    color: pickMode ? "#c4b5fd" : "var(--text-secondary)",
                    cursor: "pointer",
                    fontSize: 10,
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  <Crosshair size={10} />
                  {pickMode ? "Pick" : "Pick"}
                </button>
                {selectedElement && (
                  <span style={{
                    flex: 1,
                    fontSize: 10,
                    fontFamily: "var(--font-mono)",
                    color: "var(--text-tertiary)",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    alignSelf: "center",
                  }}>
                    {selectedElement.label}
                  </span>
                )}
              </div>

              {/* Prompt */}
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe the change..."
                rows={2}
                style={{
                  width: "100%",
                  background: "rgba(255, 255, 255, 0.04)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  borderRadius: "var(--radius-md)",
                  padding: "6px 10px",
                  fontSize: 11,
                  color: "var(--text-primary)",
                  fontFamily: "var(--font-sans)",
                  resize: "none",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />

              {/* Generate */}
              <button
                onClick={handleGenerate}
                disabled={generating || !prompt.trim() || !selectedElement}
                style={{
                  marginTop: 6,
                  width: "100%",
                  padding: "6px 12px",
                  borderRadius: "var(--radius-full)",
                  border: "none",
                  background: (generating || !prompt.trim() || !selectedElement)
                    ? "rgba(255, 255, 255, 0.06)"
                    : "var(--accent-gradient)",
                  color: (generating || !prompt.trim() || !selectedElement)
                    ? "var(--text-tertiary)"
                    : "white",
                  cursor: (generating || !prompt.trim() || !selectedElement) ? "not-allowed" : "pointer",
                  fontSize: 11,
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                }}
              >
                {generating ? <Loader2 size={12} style={{ animation: "spin 1s linear infinite" }} /> : null}
                {generating ? "Generating..." : "Generate"}
              </button>

              {/* Error */}
              {error && (
                <div style={{
                  marginTop: 6,
                  padding: "4px 8px",
                  borderRadius: "var(--radius-md)",
                  background: "rgba(239, 68, 68, 0.1)",
                  border: "1px solid rgba(239, 68, 68, 0.2)",
                  fontSize: 10,
                  color: "var(--status-error)",
                }}>
                  {error}
                </div>
              )}

              {/* Output */}
              {generatedText && (
                <div style={{
                  marginTop: 6,
                  padding: 8,
                  background: "rgba(0, 0, 0, 0.3)",
                  borderRadius: "var(--radius-md)",
                  fontSize: 10,
                  fontFamily: "var(--font-mono)",
                  color: "var(--text-secondary)",
                  maxHeight: 120,
                  overflow: "auto",
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                }}>
                  {generatedText}
                </div>
              )}

              {/* Variants */}
              {variants.length > 0 && (
                <div style={{ marginTop: 6 }}>
                  <div style={{ display: "flex", gap: 4, marginBottom: 6 }}>
                    {variants.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveVariant(i)}
                        style={{
                          flex: 1,
                          padding: "4px 0",
                          borderRadius: "var(--radius-md)",
                          border: "1px solid",
                          borderColor: i === activeVariant ? "var(--accent-start)" : "rgba(255, 255, 255, 0.08)",
                          background: i === activeVariant ? "rgba(108, 92, 231, 0.15)" : "transparent",
                          color: i === activeVariant ? "var(--accent-start)" : "var(--text-tertiary)",
                          cursor: "pointer",
                          fontSize: 10,
                          fontFamily: "var(--font-mono)",
                        }}
                      >
                        V{i + 1}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={handleAccept}
                    style={{
                      width: "100%",
                      padding: "6px 12px",
                      borderRadius: "var(--radius-full)",
                      border: "none",
                      background: "rgba(16, 185, 129, 0.15)",
                      color: "var(--status-success)",
                      cursor: "pointer",
                      fontSize: 11,
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 4,
                    }}
                  >
                    <Check size={12} />
                    Accept
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dock Bar */}
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "6px 12px",
        background: "rgba(11, 11, 18, 0.72)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderRadius: "var(--radius-xl)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.45)",
      }}>
        <NavZone />
        <Separator />
        <div style={{ display: "flex", alignItems: "center", position: "relative" }}>
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            aria-label="AI Assistant"
            title="AI Assistant"
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: "var(--accent-gradient)",
              color: "white",
              display: "grid",
              placeItems: "center",
              boxShadow: "0 4px 12px rgba(255, 114, 6, 0.3)",
              cursor: "pointer",
              border: "none",
              zIndex: 10,
              transition: "transform 0.2s ease",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.05)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
          >
            {expanded ? <X size={16} /> : <Sparkles size={16} />}
          </button>
          <AnimatePresence>
            {expanded && isHorizontal && (
              <motion.form
                onSubmit={handleSubmit}
                initial={{ width: 0, opacity: 0, marginLeft: 0 }}
                animate={{ width: 280, opacity: 1, marginLeft: 8 }}
                exit={{ width: 0, opacity: 0, marginLeft: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  background: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid var(--border-default)",
                  borderRadius: "var(--radius-full)",
                  height: 32,
                  overflow: "hidden",
                }}
              >
                <div style={{ display: "flex", gap: 2, paddingLeft: 6, paddingRight: 6, borderRight: "1px solid var(--border-subtle)" }}>
                  <button
                    type="button"
                    onClick={() => setPersona("wizard")}
                    title="Wizard Mode"
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      display: "grid",
                      placeItems: "center",
                      background: persona === "wizard" ? "rgba(255, 255, 255, 0.12)" : "transparent",
                      border: "none",
                      cursor: "pointer",
                      fontSize: 11,
                    }}
                  >
                    🧙‍♂️
                  </button>
                  <button
                    type="button"
                    onClick={() => setPersona("robot")}
                    title="AI Mode"
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      display: "grid",
                      placeItems: "center",
                      background: persona === "robot" ? "rgba(255, 255, 255, 0.12)" : "transparent",
                      border: "none",
                      cursor: "pointer",
                      fontSize: 11,
                    }}
                  >
                    🤖
                  </button>
                </div>
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={persona === "wizard" ? "Ask the Wizard..." : "What is on your mind?"}
                  style={{
                    flex: 1,
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    fontSize: 12,
                    color: "var(--text-primary)",
                    padding: "0 8px",
                    height: "100%",
                  }}
                />
                <div style={{ display: "flex", gap: 2, paddingRight: 6 }}>
                  <button
                    type="submit"
                    title="Submit Prompt"
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      display: "grid",
                      placeItems: "center",
                      background: "transparent",
                      border: "none",
                      cursor: "pointer",
                      color: "var(--text-secondary)",
                    }}
                  >
                    <Search size={12} />
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
        <Separator />
        {/* Paintbrush — toggles panel */}
        <button
          type="button"
          onClick={() => setImpeccable({ panelOpen: !panelOpen })}
          aria-label="Impeccable"
          title="Impeccable Design"
          style={{
            width: 36, height: 36, borderRadius: "50%",
            display: "grid", placeItems: "center",
            cursor: "pointer", border: "none",
            background: panelOpen
              ? "linear-gradient(135deg, #7866ff, #a855f7)"
              : "rgba(255,255,255,0.05)",
            color: panelOpen ? "white" : "var(--text-secondary)",
            boxShadow: panelOpen ? "0 0 18px rgba(120,102,255,0.45)" : "none",
            transition: "all 0.25s cubic-bezier(0.16,1,0.3,1)",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.05)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
        >
          <Paintbrush size={16} />
        </button>
        <Separator />
        <TransformButton />
      </div>
    </nav>
  );
}

function Separator() {
  return (
    <div
      style={{
        width: 1,
        height: 20,
        background: "rgba(255,255,255,0.06)",
        flexShrink: 0,
      }}
    />
  );
}

function getDockPositionStyle(position: DockPosition): React.CSSProperties {
  switch (position) {
    case "bottom":
      return { bottom: 12, left: "50%", transform: "translateX(-50%)" };
    case "top":
      return { top: 12, left: "50%", transform: "translateX(-50%)" };
    case "left":
      return { left: 12, top: "50%", transform: "translateY(-50%)" };
    case "right":
      return { right: 12, top: "50%", transform: "translateY(-50%)" };
    default:
      return { bottom: 12, left: "50%", transform: "translateX(-50%)" };
  }
}

function buildPrompt(element: SelectedElement, userPrompt: string): string {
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

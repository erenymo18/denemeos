"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Search, X, Paintbrush } from "lucide-react";
import { useSettingsStore, type DockPosition } from "@/store/settings-store";
import { useWindowStore } from "@/store/window-store";
import { NavZone } from "./NavZone";
import { TransformButton } from "./TransformButton";
import { ImpeccablePanel } from "@/components/impeccable/ImpeccablePanel";

export function Dock() {
  const position = useSettingsStore((s) => s.dock.position);
  const isHorizontal = position === "bottom" || position === "top";
  const posStyle = getDockPositionStyle(position);
  const bringSpaceToFront = useWindowStore((s) => s.bringSpaceToFront);
  
  const panelOpen = useSettingsStore((s) => s.impeccable.panelOpen);
  const setImpeccable = useSettingsStore((s) => s.setImpeccable);

  const [expanded, setExpanded] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [persona, setPersona] = useState<"wizard" | "robot">("robot");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    
    // Focus Genesis AI planning workspace space on submit
    bringSpaceToFront("genesis");
    
    // Reset state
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
        flexDirection: isHorizontal ? "row" : "column",
        alignItems: "center",
        gap: 12,
        padding: isHorizontal ? "6px 12px" : "12px 6px",
        "--dock-transform-hover": position === "bottom" || position === "top"
          ? "translate(-50%, -4px) scale(1.04)"
          : position === "left"
            ? "translate(4px, -50%) scale(1.04)"
            : "translate(-4px, -50%) scale(1.04)",
      } as React.CSSProperties}
    >
      <NavZone />
      <Separator horizontal={isHorizontal} />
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
      <Separator horizontal={isHorizontal} />
      {/* Impeccable — dock-attached design panel */}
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
      <Separator horizontal={isHorizontal} />
      <TransformButton />
      <ImpeccablePanel />
    </nav>
  );
}

function Separator({ horizontal }: { horizontal: boolean }) {
  return (
    <div
      style={{
        width: horizontal ? 1 : 20,
        height: horizontal ? 20 : 1,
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

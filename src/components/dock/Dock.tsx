"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Paintbrush, Sparkles, Search, X, Brain, Terminal, Atom, Code } from "lucide-react";
import { useSettingsStore, type DockPosition } from "@/store/settings-store";
import { useWindowStore } from "@/store/window-store";
import { NavZone } from "./NavZone";
import { TransformButton } from "./TransformButton";
import { ImpeccablePanel } from "@/components/impeccable/ImpeccablePanel";
import type { SpaceId } from "@/lib/spaces";

export function Dock() {
  const position = useSettingsStore((s) => s.dock.position);
  const isHorizontal = position === "bottom" || position === "top";
  const posStyle = getDockPositionStyle(position);
  const bringSpaceToFront = useWindowStore((s) => s.bringSpaceToFront);

  const [expanded, setExpanded] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [persona, setPersona] = useState<"wizard" | "robot">("robot");

  const panelOpen = useSettingsStore((s) => s.impeccable.panelOpen);
  const setImpeccable = useSettingsStore((s) => s.setImpeccable);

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
        gap: 8,
      } as React.CSSProperties}
    >
      <motion.div
        layout
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
        className="glass-level-2"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "8px 18px",
          borderRadius: expanded ? "24px" : "var(--radius-full)",
          transition: "border-radius 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <NavZone />
        
        <Separator />

        {/* Agent Cells Zone */}
        <AgentZone bringSpaceToFront={bringSpaceToFront} />

        <Separator />

        {/* AI Assistant */}
        <div style={{ display: "flex", alignItems: "center", position: "relative" }}>
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            style={{
              width: 40,
              height: 40,
              borderRadius: "50%",
              background: "var(--accent-gradient)",
              color: "white",
              display: "grid",
              placeItems: "center",
              boxShadow: "0 0 20px rgba(255, 114, 6, 0.4)",
              cursor: "pointer",
              border: "none",
              zIndex: 10,
              transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.1) rotate(5deg)";
              e.currentTarget.style.boxShadow = "0 0 28px rgba(255, 114, 6, 0.6)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1) rotate(0deg)";
              e.currentTarget.style.boxShadow = "0 0 20px rgba(255, 114, 6, 0.4)";
            }}
          >
            {expanded ? <X size={18} /> : <Sparkles size={18} />}
          </button>
          <AnimatePresence>
            {expanded && isHorizontal && (
              <motion.form
                onSubmit={handleSubmit}
                initial={{ width: 0, opacity: 0, scale: 0.9 }}
                animate={{ width: 340, opacity: 1, scale: 1, marginLeft: 12 }}
                exit={{ width: 0, opacity: 0, scale: 0.9, marginLeft: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  background: "rgba(255, 255, 255, 0.03)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  borderRadius: "var(--radius-full)",
                  height: 38,
                  overflow: "hidden",
                  boxShadow: "inset 0 1px 2px rgba(255, 255, 255, 0.05)",
                }}
              >
                <div style={{ display: "flex", gap: 4, paddingLeft: 8, paddingRight: 8, borderRight: "1px solid rgba(255, 255, 255, 0.08)" }}>
                  <motion.button
                    type="button"
                    onClick={() => setPersona("wizard")}
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.9 }}
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      display: "grid",
                      placeItems: "center",
                      background: persona === "wizard" ? "rgba(255, 255, 255, 0.08)" : "transparent",
                      border: "none",
                      cursor: "pointer",
                      fontSize: 12,
                      transition: "background 0.2s",
                    }}
                    title="Wizard Mode"
                  >
                    🧙‍♂️
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={() => setPersona("robot")}
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.9 }}
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      display: "grid",
                      placeItems: "center",
                      background: persona === "robot" ? "rgba(255, 255, 255, 0.08)" : "transparent",
                      border: "none",
                      cursor: "pointer",
                      fontSize: 12,
                      transition: "background 0.2s",
                    }}
                    title="Robot Mode"
                  >
                    🤖
                  </motion.button>
                </div>
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={persona === "wizard" ? "Sihirbaza sor..." : "Aklından ne geçiyor?"}
                  style={{
                    flex: 1,
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    fontSize: "12px",
                    color: "var(--text-primary)",
                    padding: "0 12px",
                    height: "100%",
                  }}
                />
                <div style={{ display: "flex", paddingRight: 8 }}>
                  <button
                    type="submit"
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      display: "grid",
                      placeItems: "center",
                      background: "transparent",
                      border: "none",
                      cursor: "pointer",
                      color: "var(--accent-orange)",
                    }}
                  >
                    <Search size={14} />
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        <Separator />

        {/* Impeccable Panel Toggle */}
        <div style={{ position: "relative" }}>
          <ImpeccablePanel />
          <button
            type="button"
            onClick={() => setImpeccable({ panelOpen: !panelOpen })}
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
              border: "none",
              background: panelOpen ? "var(--accent-gradient)" : "rgba(255,255,255,0.05)",
              color: panelOpen ? "white" : "var(--text-secondary)",
              boxShadow: panelOpen ? "0 0 20px rgba(139, 92, 246, 0.4)" : "none",
              transition: "all 0.3s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.1)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            <Paintbrush size={16} />
          </button>
        </div>

        <Separator />
        <TransformButton />
      </motion.div>
    </nav>
  );
}

function Separator() {
  return (
    <div
      style={{
        width: 1,
        height: 24,
        background: "rgba(255,255,255,0.08)",
        flexShrink: 0,
      }}
    />
  );
}


/* ─── Agent Cells Section ─── */

interface AgentCellProps {
  name: string;
  role: string;
  icon: React.ElementType;
  glowColor: string;
  status: "Active" | "Standby" | "Self";
  onClick: () => void;
}

function AgentCell({ name, role, icon: Icon, glowColor, status, onClick }: AgentCellProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      style={{ position: "relative" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <motion.button
        type="button"
        onClick={onClick}
        whileHover={{ scale: 1.1, y: -2 }}
        whileTap={{ scale: 0.95 }}
        style={{
          width: 36,
          height: 36,
          borderRadius: "50%",
          display: "grid",
          placeItems: "center",
          background: hovered ? "rgba(255, 255, 255, 0.05)" : "rgba(255, 255, 255, 0.02)",
          border: `1px solid ${hovered ? glowColor : "rgba(255, 255, 255, 0.06)"}`,
          color: hovered ? glowColor : "var(--text-secondary)",
          cursor: "pointer",
          transition: "border-color 0.3s ease, color 0.3s ease",
          boxShadow: hovered ? `0 0 12px ${glowColor}40` : "none",
        }}
        title={`${name} (${status})`}
      >
        <Icon size={16} />
      </motion.button>

      {/* Pulsing indicator dot */}
      <span
        style={{
          position: "absolute",
          bottom: -2,
          left: "50%",
          transform: "translateX(-50%)",
          width: 4,
          height: 4,
          borderRadius: "50%",
          background: status === "Active" || status === "Self" ? glowColor : "var(--text-tertiary)",
          boxShadow: status === "Active" || status === "Self" ? `0 0 6px ${glowColor}` : "none",
          opacity: status === "Active" || status === "Self" ? 1 : 0.4,
        }}
      />

      {/* Glass Tooltip */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            style={{
              position: "absolute",
              bottom: "100%",
              left: "50%",
              transform: "translateX(-50%)",
              marginBottom: 12,
              padding: "8px 12px",
              background: "rgba(10, 10, 18, 0.9)",
              backdropFilter: "blur(24px)",
              WebkitBackdropFilter: "blur(24px)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              borderRadius: "8px",
              boxShadow: "0 10px 25px rgba(0,0,0,0.6)",
              color: "white",
              fontSize: "11px",
              whiteSpace: "nowrap",
              pointerEvents: "none",
              zIndex: 1000,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 2,
            }}
          >
            <div style={{ fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: glowColor,
                  boxShadow: `0 0 6px ${glowColor}`,
                }}
              />
              {name}
            </div>
            <div style={{ color: "var(--text-secondary)", fontSize: "10px" }}>
              {role} • {status}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AgentZone({ bringSpaceToFront }: { bringSpaceToFront: (id: SpaceId) => void }) {
  const agents = [
    {
      name: "Claude",
      role: "Conductor",
      icon: Terminal,
      glowColor: "#F97316", // workspace / orange
      status: "Active" as const,
      onClick: () => bringSpaceToFront("genesis"),
    },
    {
      name: "Gemini",
      role: "System Analyst",
      icon: Brain,
      glowColor: "#B478FF", // genesis / purple
      status: "Active" as const,
      onClick: () => bringSpaceToFront("console"),
    },
    {
      name: "Antigravity",
      role: "Visual Architect",
      icon: Atom,
      glowColor: "#EC4899", // design / pink
      status: "Self" as const,
      onClick: () => bringSpaceToFront("design"),
    },
    {
      name: "OpenCode",
      role: "Refactoring Peer",
      icon: Code,
      glowColor: "#10B981", // dashboard / green
      status: "Standby" as const,
      onClick: () => bringSpaceToFront("workspace"),
    },
  ];

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      {agents.map((agent) => (
        <AgentCell key={agent.name} {...agent} />
      ))}
    </div>
  );
}

function getDockPositionStyle(position: DockPosition): React.CSSProperties {
  switch (position) {
    case "bottom":
      return { bottom: 24, left: "50%", transform: "translateX(-50%)" };
    case "top":
      return { top: 24, left: "50%", transform: "translateX(-50%)" };
    case "left":
      return { left: 24, top: "50%", transform: "translateY(-50%)" };
    case "right":
      return { right: 24, top: "50%", transform: "translateY(-50%)" };
    default:
      return { bottom: 24, left: "50%", transform: "translateX(-50%)" };
  }
}

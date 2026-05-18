"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useWindowStore } from "@/store/window-store";
import { SPACES } from "@/lib/spaces";

interface CommandBarProps {
  open: boolean;
  onClose: () => void;
}

export function CommandBar({ open, onClose }: CommandBarProps) {
  if (!open) return null;
  return <CommandBarInner onClose={onClose} />;
}

interface ActionItem {
  id: string;
  label: string;
  action: () => void;
}

function CommandBarInner({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const { minimizeAll, restoreAll, closeAll, open: openWindow } = useWindowStore();

  const actions = useMemo<ActionItem[]>(() => [
    { id: "minimize-all", label: "Minimize all windows", action: () => { minimizeAll(); onClose(); } },
    { id: "restore-all", label: "Restore all windows", action: () => { restoreAll(); onClose(); } },
    { id: "close-all", label: "Close all windows", action: () => { closeAll(); onClose(); } },
    ...SPACES.map((s) => ({
      id: `tile-${s.id}-left`,
      label: `Tile ${s.label} left`,
      action: () => { openWindow(s.id, { mode: "tiled-left" }); onClose(); },
    })),
    ...SPACES.map((s) => ({
      id: `tile-${s.id}-right`,
      label: `Tile ${s.label} right`,
      action: () => { openWindow(s.id, { mode: "tiled-right" }); onClose(); },
    })),
  ], [minimizeAll, restoreAll, closeAll, openWindow, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions.slice(0, 8);
    return actions.filter((a) => a.label.toLowerCase().includes(q));
  }, [query, actions]);

  const effectiveIndex = results.length === 0 ? 0 : Math.min(activeIndex, results.length - 1);

  useEffect(() => {
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(t);
  }, []);

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
    if (e.key === "ArrowDown") { e.preventDefault(); setActiveIndex((i) => Math.min(i + 1, results.length - 1)); return; }
    if (e.key === "ArrowUp") { e.preventDefault(); setActiveIndex((i) => Math.max(i - 1, 0)); return; }
    if (e.key === "Enter") {
      e.preventDefault();
      const pick = results[effectiveIndex];
      if (pick) pick.action();
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command bar"
      onClick={onClose}
      onKeyDown={handleKey}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "fixed",
          bottom: 80,
          left: "50%",
          transform: "translateX(-50%)",
          width: "min(480px, 90vw)",
          background: "var(--bg-surface)",
          border: "1px solid var(--border-default)",
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-xl)",
          overflow: "hidden",
        }}
      >
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActiveIndex(0); }}
          placeholder="Run action…"
          aria-label="Command bar input"
          style={{
            width: "100%",
            background: "transparent",
            border: "none",
            outline: "none",
            color: "var(--text-primary)",
            fontFamily: "var(--font-mono)",
            fontSize: "var(--text-sm)",
            padding: "12px 16px",
            borderBottom: results.length > 0 ? "1px solid var(--border-default)" : "none",
          }}
        />

        {results.length > 0 && (
          <ul style={{ listStyle: "none", padding: 4, margin: 0, maxHeight: 200, overflowY: "auto" }}>
            {results.map((item, i) => (
              <li key={item.id}>
                <button
                  type="button"
                  onMouseEnter={() => setActiveIndex(i)}
                  onClick={item.action}
                  style={{
                    width: "100%",
                    padding: "7px 12px",
                    fontSize: "var(--text-xs)",
                    fontFamily: "var(--font-mono)",
                    background: i === effectiveIndex ? "var(--bg-elevated)" : "transparent",
                    border: "none",
                    borderRadius: "var(--radius-sm)",
                    cursor: "pointer",
                    color: "var(--text-primary)",
                    textAlign: "left",
                  }}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </motion.div>
    </div>
  );
}

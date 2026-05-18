"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { SPACES } from "@/lib/spaces";
import { useWindowStore } from "@/store/window-store";

interface LauncherProps {
  open: boolean;
  onClose: () => void;
}

interface LauncherItem {
  id: string;
  group: "open" | "actions";
  label: string;
  description: string;
  kbd?: string;
  action: () => void;
}

export function Launcher({ open, onClose }: LauncherProps) {
  if (!open) return null;
  return <LauncherInner onClose={onClose} />;
}

function LauncherInner({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const bringSpaceToFront = useWindowStore((s) => s.bringSpaceToFront);
  const openWindow = useWindowStore((s) => s.open);
  const minimizeAll = useWindowStore((s) => s.minimizeAll);
  const restoreAll = useWindowStore((s) => s.restoreAll);
  const closeAll = useWindowStore((s) => s.closeAll);

  const items = useMemo<LauncherItem[]>(() => {
    const openItems: LauncherItem[] = SPACES.map((s) => ({
      id: `open-${s.id}`,
      group: "open",
      label: s.label,
      description: s.tagline,
      kbd: `⌘${s.kbd}`,
      action: () => { bringSpaceToFront(s.id); onClose(); },
    }));

    const actionItems: LauncherItem[] = [
      ...SPACES.map((s) => ({
        id: `new-${s.id}`,
        group: "actions" as const,
        label: `New ${s.label} window`,
        description: "Open new instance",
        action: () => { openWindow(s.id, { mode: "window" as const }); onClose(); },
      })),
      { id: "minimize-all", group: "actions", label: "Minimize all", description: "Hide all windows", action: () => { minimizeAll(); onClose(); } },
      { id: "restore-all", group: "actions", label: "Restore all", description: "Show all windows", action: () => { restoreAll(); onClose(); } },
      { id: "close-all", group: "actions", label: "Close all", description: "Close all windows", action: () => { closeAll(); onClose(); } },
    ];

    return [...openItems, ...actionItems];
  }, [bringSpaceToFront, openWindow, minimizeAll, restoreAll, closeAll, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      item.label.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)
    );
  }, [query, items]);

  const effectiveIndex = results.length === 0 ? 0 : Math.min(activeIndex, results.length - 1);

  useEffect(() => {
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(t);
  }, []);

  function handleKey(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
    if (e.key === "ArrowDown") { e.preventDefault(); setActiveIndex((i) => Math.min(i + 1, results.length - 1)); return; }
    if (e.key === "ArrowUp") { e.preventDefault(); setActiveIndex((i) => Math.max(i - 1, 0)); return; }
    if (e.key === "Enter") {
      e.preventDefault();
      const pick = results[effectiveIndex];
      if (pick) pick.action();
    }
  }

  // Group results
  const openResults = results.filter((r) => r.group === "open");
  const actionResults = results.filter((r) => r.group === "actions");
  let globalIdx = 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AIOS Launcher"
      onKeyDown={handleKey}
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "var(--bg-overlay)",
        backdropFilter: "blur(6px)",
        display: "grid",
        placeItems: "start center",
        paddingTop: "14vh",
        zIndex: 1000,
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: -8, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(560px, 92vw)",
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
          placeholder="Open space, run action…"
          aria-label="Launcher search"
          style={{
            width: "100%",
            background: "transparent",
            border: "none",
            outline: "none",
            color: "var(--text-primary)",
            fontFamily: "var(--font-sans)",
            fontSize: "var(--text-md)",
            padding: "16px 18px",
            borderBottom: "1px solid var(--border-default)",
          }}
        />

        <div style={{ maxHeight: 360, overflowY: "auto", padding: 6 }}>
          {results.length === 0 && (
            <div style={{ padding: "14px 14px", color: "var(--text-tertiary)", fontSize: "var(--text-sm)" }}>
              No matches.
            </div>
          )}

          {openResults.length > 0 && (
            <>
              <GroupHeader>Spaces</GroupHeader>
              {openResults.map((item) => {
                const idx = globalIdx++;
                return <ResultRow key={item.id} item={item} active={idx === effectiveIndex} onHover={() => setActiveIndex(idx)} />;
              })}
            </>
          )}

          {actionResults.length > 0 && (
            <>
              <GroupHeader>Actions</GroupHeader>
              {actionResults.map((item) => {
                const idx = globalIdx++;
                return <ResultRow key={item.id} item={item} active={idx === effectiveIndex} onHover={() => setActiveIndex(idx)} />;
              })}
            </>
          )}
        </div>

        <div
          style={{
            padding: "8px 14px",
            borderTop: "1px solid var(--border-default)",
            fontSize: 10,
            color: "var(--text-tertiary)",
            fontFamily: "var(--font-mono)",
            letterSpacing: "0.08em",
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span>↑↓ navigate · ↵ select · esc close</span>
          <span>AIOS LAUNCHER</span>
        </div>
      </motion.div>
    </div>
  );
}

function GroupHeader({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ padding: "8px 12px 4px", fontSize: 10, fontFamily: "var(--font-mono)", color: "var(--text-tertiary)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
      {children}
    </div>
  );
}

function ResultRow({ item, active, onHover }: { item: LauncherItem; active: boolean; onHover: () => void }) {
  return (
    <button
      type="button"
      onMouseEnter={onHover}
      onClick={item.action}
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "8px 12px",
        background: active ? "var(--bg-elevated)" : "transparent",
        border: "none",
        borderRadius: "var(--radius-md)",
        cursor: "pointer",
        color: "var(--text-primary)",
        textAlign: "left",
      }}
    >
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: "block", fontSize: "var(--text-sm)" }}>{item.label}</span>
        <span style={{ display: "block", fontSize: "var(--text-xs)", color: "var(--text-tertiary)" }}>{item.description}</span>
      </span>
      {item.kbd && (
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-xs)", color: "var(--text-tertiary)" }}>
          {item.kbd}
        </span>
      )}
    </button>
  );
}

"use client";

import { useRef, useCallback, type ReactNode } from "react";
import { motion } from "framer-motion";
import { useWindowStore, type WindowInstance } from "@/store/window-store";
import { SPACE_BY_ID } from "@/lib/spaces";
import { Maximize2, Columns2, Move, Minus, X } from "lucide-react";

interface WindowFrameProps {
  window: WindowInstance;
  children: ReactNode;
}

export function WindowFrame({ window: win, children }: WindowFrameProps) {
  const { focus, close, minimize, setMode, move } = useWindowStore();
  const focusedId = useWindowStore((s) => s.focusedId);
  const isFocused = focusedId === win.id;
  const dragRef = useRef<{ startX: number; startY: number; winX: number; winY: number } | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  const space = SPACE_BY_ID[win.spaceId];
  const title = win.title ?? space?.label ?? win.spaceId;

  const handlePointerDown = useCallback(() => {
    if (!isFocused) focus(win.id);
  }, [isFocused, focus, win.id]);

  // Drag handling for window mode
  const handleDragStart = useCallback((e: React.PointerEvent) => {
    if (win.mode !== "window") return;
    e.preventDefault();
    dragRef.current = { startX: e.clientX, startY: e.clientY, winX: win.position.x, winY: win.position.y };

    function onMove(ev: PointerEvent) {
      if (!dragRef.current) return;
      const dx = ev.clientX - dragRef.current.startX;
      const dy = ev.clientY - dragRef.current.startY;
      move(win.id, { x: dragRef.current.winX + dx, y: dragRef.current.winY + dy });
    }
    function onUp() {
      dragRef.current = null;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    }
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }, [win.mode, win.position, win.id, move]);

  // Compute style based on mode
  const frameStyle = getFrameStyle(win);

  return (
    <motion.div
      ref={frameRef}
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      onPointerDown={handlePointerDown}
      style={{
        ...frameStyle,
        zIndex: win.zIndex,
        display: win.minimized ? "none" : "flex",
        flexDirection: "column",
        borderRadius: "var(--radius-lg)",
        border: `1px solid ${isFocused ? "var(--window-chrome-border)" : "var(--glass-border)"}`,
        boxShadow: isFocused ? "var(--window-shadow)" : "var(--glass-shadow)",
        backdropFilter: "blur(var(--glass-blur))",
        WebkitBackdropFilter: "blur(var(--glass-blur))",
        overflow: "hidden",
        background: "var(--glass-bg)",
      }}
    >
      {/* Chrome / title bar */}
      <div
        onPointerDown={handleDragStart}
        style={{
          height: "var(--window-chrome-height)",
          minHeight: 36,
          background: "var(--window-chrome-bg)",
          borderBottom: "1px solid var(--border-subtle)",
          display: "flex",
          alignItems: "center",
          padding: "0 10px",
          gap: 8,
          cursor: win.mode === "window" ? "grab" : "default",
          userSelect: "none",
        }}
      >
        {/* Space icon */}
        {space && (
          <span style={{ color: space.glowVar, display: "grid", placeItems: "center" }}>
            <space.icon size={14} strokeWidth={1.75} />
          </span>
        )}

        {/* Title */}
        <span
          style={{
            flex: 1,
            fontSize: "var(--text-xs)",
            color: "var(--text-secondary)",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {title}
        </span>

        {/* Mode buttons */}
        <button
          type="button"
          onClick={() => setMode(win.id, "focused")}
          aria-label="Focused mode"
          title="Focused"
          style={chromeBtn(win.mode === "focused")}
        >
          <Maximize2 size={11} />
        </button>
        <button
          type="button"
          onClick={() => setMode(win.id, "tiled-left")}
          aria-label="Tiled mode"
          title="Tile"
          style={chromeBtn(win.mode.startsWith("tiled"))}
        >
          <Columns2 size={11} />
        </button>
        <button
          type="button"
          onClick={() => setMode(win.id, "window")}
          aria-label="Window mode"
          title="Window"
          style={chromeBtn(win.mode === "window")}
        >
          <Move size={11} />
        </button>

        <div style={{ width: 1, height: 14, background: "var(--border-subtle)", margin: "0 2px" }} />

        <button type="button" onClick={() => minimize(win.id)} aria-label="Minimize" style={chromeBtn(false)}>
          <Minus size={11} />
        </button>
        <button type="button" onClick={() => close(win.id)} aria-label="Close" style={chromeBtn(false)}>
          <X size={11} />
        </button>
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflow: "auto", position: "relative" }}>
        {children}
      </div>
    </motion.div>
  );
}

function chromeBtn(active: boolean): React.CSSProperties {
  return {
    background: active ? "rgba(255,255,255,0.08)" : "transparent",
    border: "none",
    borderRadius: 4,
    width: 22,
    height: 22,
    display: "grid",
    placeItems: "center",
    cursor: "pointer",
    color: active ? "var(--text-primary)" : "var(--text-tertiary)",
    transition: "background 0.15s, color 0.15s",
  };
}

function getFrameStyle(win: WindowInstance): React.CSSProperties {
  switch (win.mode) {
    case "focused":
      return { position: "absolute", inset: 0 };
    case "tiled-left":
      return { position: "absolute", top: 0, left: 0, bottom: 0, width: "50%" };
    case "tiled-right":
      return { position: "absolute", top: 0, right: 0, bottom: 0, width: "50%" };
    case "tiled-tl":
      return { position: "absolute", top: 0, left: 0, width: "50%", height: "50%" };
    case "tiled-tr":
      return { position: "absolute", top: 0, right: 0, width: "50%", height: "50%" };
    case "tiled-bl":
      return { position: "absolute", bottom: 0, left: 0, width: "50%", height: "50%" };
    case "tiled-br":
      return { position: "absolute", bottom: 0, right: 0, width: "50%", height: "50%" };
    case "window":
      return {
        position: "absolute",
        top: win.position.y,
        left: win.position.x,
        width: win.size.w,
        height: win.size.h,
      };
    default:
      return { position: "absolute", inset: 0 };
  }
}

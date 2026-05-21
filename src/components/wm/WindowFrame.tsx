"use client";

import { useRef, useCallback, type ReactNode } from "react";
import { motion } from "framer-motion";
import { useWindowStore, type WindowInstance } from "@/store/window-store";
import { SPACE_BY_ID } from "@/lib/spaces";
import { Maximize2, Move, Minus, X } from "lucide-react";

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

  const frameStyle = getFrameStyle(win);

  return (
    <motion.div
      ref={frameRef}
      layout
      initial={{ opacity: 0, scale: 0.98, y: 10 }}
      animate={{ 
        opacity: 1, 
        scale: 1, 
        y: 0,
        boxShadow: isFocused 
          ? "0 35px 100px rgba(0, 0, 0, 0.85), 0 0 35px rgba(255, 114, 6, 0.25), inset 0 1px 1px rgba(255, 255, 255, 0.05)" 
          : "0 12px 45px rgba(0, 0, 0, 0.45)"
      }}
      exit={{ opacity: 0, scale: 0.98, y: 10 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      onPointerDown={handlePointerDown}
      style={{
        ...frameStyle,
        zIndex: win.zIndex,
        display: win.minimized ? "none" : "flex",
        flexDirection: "column",
        borderRadius: "var(--radius-lg)",
        border: isFocused 
          ? "1px solid rgba(255, 114, 6, 0.45)" 
          : "1px solid rgba(255, 255, 255, 0.06)",
        backdropFilter: "blur(40px)",
        WebkitBackdropFilter: "blur(40px)",
        overflow: "hidden",
        background: isFocused ? "rgba(8, 8, 14, 0.85)" : "rgba(8, 8, 14, 0.7)",
        transition: "border-color 0.3s ease, background 0.3s ease, box-shadow 0.3s ease",
      }}
    >
      {/* Chrome / title bar */}
      <div
        onPointerDown={handleDragStart}
        style={{
          height: 40,
          background: isFocused 
            ? "linear-gradient(90deg, rgba(255, 114, 6, 0.1), transparent)" 
            : "rgba(255, 255, 255, 0.02)",
          borderBottom: "1px solid rgba(255, 255, 255, 0.04)",
          display: "flex",
          alignItems: "center",
          padding: "0 14px",
          gap: 12,
          cursor: win.mode === "window" ? "grab" : "default",
          userSelect: "none",
        }}
      >
        {space && (
          <span style={{ 
            color: isFocused ? "var(--accent-orange)" : "var(--text-tertiary)", 
            display: "grid", 
            placeItems: "center",
            filter: isFocused ? "drop-shadow(0 0 5px var(--accent-orange))" : "none",
            transition: "all 0.3s ease"
          }}>
            <space.icon size={16} strokeWidth={2} />
          </span>
        )}

        <span
          style={{
            flex: 1,
            fontSize: "11px",
            fontWeight: 700,
            color: isFocused ? "var(--text-primary)" : "var(--text-secondary)",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            transition: "color 0.3s ease"
          }}
        >
          {title}
        </span>

        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <button
            type="button"
            onClick={() => setMode(win.id, "focused")}
            style={chromeBtn(win.mode === "focused", isFocused)}
          >
            <Maximize2 size={12} />
          </button>
          <button
            type="button"
            onClick={() => setMode(win.id, "window")}
            style={chromeBtn(win.mode === "window", isFocused)}
          >
            <Move size={12} />
          </button>

          <div style={{ width: 1, height: 12, background: "rgba(255,255,255,0.1)", margin: "0 4px" }} />

          <button type="button" onClick={() => minimize(win.id)} style={chromeBtn(false, isFocused)}>
            <Minus size={12} />
          </button>
          <button 
            type="button" 
            onClick={() => close(win.id)} 
            style={{
              ...chromeBtn(false, isFocused),
              color: isFocused ? "#EF4444" : "var(--text-tertiary)"
            }}
          >
            <X size={12} />
          </button>
        </div>
      </div>

      <div style={{ flex: 1, overflow: "auto", position: "relative" }}>
        {children}
      </div>
    </motion.div>
  );
}

function chromeBtn(active: boolean, focused: boolean): React.CSSProperties {
  return {
    background: active ? "rgba(255,255,255,0.08)" : "transparent",
    border: "none",
    borderRadius: 6,
    width: 26,
    height: 26,
    display: "grid",
    placeItems: "center",
    cursor: "pointer",
    color: active 
      ? "var(--text-primary)" 
      : focused 
      ? "var(--text-secondary)" 
      : "var(--text-tertiary)",
    transition: "all 0.2s ease",
  };
}

function getFrameStyle(win: WindowInstance): React.CSSProperties {
  switch (win.mode) {
    case "focused":
      return { position: "absolute", inset: 12 };
    case "tiled-left":
      return { position: "absolute", top: 12, left: 12, bottom: 12, width: "calc(50% - 18px)" };
    case "tiled-right":
      return { position: "absolute", top: 12, right: 12, bottom: 12, width: "calc(50% - 18px)" };
    case "window":
      return {
        position: "absolute",
        top: win.position.y,
        left: win.position.x,
        width: win.size.w,
        height: win.size.h,
      };
    default:
      return { position: "absolute", inset: 12 };
  }
}

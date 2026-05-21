"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GripHorizontal, X } from "lucide-react";
import { useWidgetsStore } from "@/store/widgets-store";
import type { WidgetInstance } from "@/lib/widgets/types";

interface Props {
  widget: WidgetInstance;
  children: React.ReactNode;
  canvasRef: React.RefObject<HTMLDivElement | null>;
}

const GRID = 24;

export function WidgetFrame({ widget, children, canvasRef }: Props) {
  const moveWidget = useWidgetsStore((s) => s.moveWidget);
  const bringToFront = useWidgetsStore((s) => s.bringToFront);
  const removeWidget = useWidgetsStore((s) => s.removeWidget);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const dragState = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.stopPropagation();
      (e.target as Element).setPointerCapture?.(e.pointerId);
      bringToFront(widget.id);
      dragState.current = {
        startX: e.clientX,
        startY: e.clientY,
        origX: widget.position.x,
        origY: widget.position.y,
      };
      setDragging(true);
    },
    [widget.id, widget.position.x, widget.position.y, bringToFront]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragState.current) return;
      const { startX, startY, origX, origY } = dragState.current;
      let nx = origX + (e.clientX - startX);
      let ny = origY + (e.clientY - startY);

      // Alt-hold → grid snap
      if (e.altKey) {
        nx = Math.round(nx / GRID) * GRID;
        ny = Math.round(ny / GRID) * GRID;
      }

      // Canvas sınırları içinde tut
      const canvas = canvasRef.current;
      if (canvas) {
        const r = canvas.getBoundingClientRect();
        nx = Math.max(0, Math.min(nx, r.width - widget.size.w));
        ny = Math.max(0, Math.min(ny, r.height - widget.size.h));
      }

      moveWidget(widget.id, { x: nx, y: ny });
    },
    [widget.id, widget.size.w, widget.size.h, canvasRef, moveWidget]
  );

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    (e.target as Element).releasePointerCapture?.(e.pointerId);
    dragState.current = null;
    setDragging(false);
  }, []);

  // Initial mount animation
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <motion.div
      initial={mounted ? false : { scale: 0.85, opacity: 0 }}
      animate={{
        scale: dragging ? 1.02 : 1,
        opacity: 1,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      style={{
        position: "absolute",
        left: widget.position.x,
        top: widget.position.y,
        width: widget.size.w,
        height: widget.size.h,
        zIndex: widget.zIndex,
        background: hovered || dragging ? "rgba(10, 10, 18, 0.35)" : "rgba(10, 10, 18, 0.15)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        border: dragging
          ? "1px solid rgba(255, 114, 6, 0.25)"
          : hovered
          ? "1px solid rgba(255, 255, 255, 0.08)"
          : "1px solid rgba(255, 255, 255, 0.04)",
        borderRadius: 14,
        boxShadow: dragging
          ? "0 20px 48px rgba(0, 0, 0, 0.65), 0 0 20px rgba(255, 114, 6, 0.18)"
          : hovered
          ? "0 8px 24px rgba(0, 0, 0, 0.3)"
          : "none",
        overflow: "hidden",
        userSelect: "none",
        transition: "background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease",
      }}
    >
      {/* HUD corner brackets */}
      <div style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 1,
      }}>
        {/* Top-Left */}
        <div style={{
          position: "absolute",
          top: 6,
          left: 6,
          width: 8,
          height: 8,
          borderTop: `1.5px solid ${hovered || dragging ? "var(--accent-orange)" : "rgba(255,255,255,0.15)"}`,
          borderLeft: `1.5px solid ${hovered || dragging ? "var(--accent-orange)" : "rgba(255,255,255,0.15)"}`,
          boxShadow: hovered || dragging ? "0 0 5px var(--accent-orange)" : "none",
          transition: "all 0.3s ease",
        }} />
        {/* Top-Right */}
        <div style={{
          position: "absolute",
          top: 6,
          right: 6,
          width: 8,
          height: 8,
          borderTop: `1.5px solid ${hovered || dragging ? "var(--accent-orange)" : "rgba(255,255,255,0.15)"}`,
          borderRight: `1.5px solid ${hovered || dragging ? "var(--accent-orange)" : "rgba(255,255,255,0.15)"}`,
          boxShadow: hovered || dragging ? "0 0 5px var(--accent-orange)" : "none",
          transition: "all 0.3s ease",
        }} />
        {/* Bottom-Left */}
        <div style={{
          position: "absolute",
          bottom: 6,
          left: 6,
          width: 8,
          height: 8,
          borderBottom: `1.5px solid ${hovered || dragging ? "var(--accent-orange)" : "rgba(255,255,255,0.15)"}`,
          borderLeft: `1.5px solid ${hovered || dragging ? "var(--accent-orange)" : "rgba(255,255,255,0.15)"}`,
          boxShadow: hovered || dragging ? "0 0 5px var(--accent-orange)" : "none",
          transition: "all 0.3s ease",
        }} />
        {/* Bottom-Right */}
        <div style={{
          position: "absolute",
          bottom: 6,
          right: 6,
          width: 8,
          height: 8,
          borderBottom: `1.5px solid ${hovered || dragging ? "var(--accent-orange)" : "rgba(255,255,255,0.15)"}`,
          borderRight: `1.5px solid ${hovered || dragging ? "var(--accent-orange)" : "rgba(255,255,255,0.15)"}`,
          boxShadow: hovered || dragging ? "0 0 5px var(--accent-orange)" : "none",
          transition: "all 0.3s ease",
        }} />
      </div>

      {/* Drag handle (top strip) */}
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 16,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: dragging ? "grabbing" : "grab",
          color: hovered || dragging ? "rgba(255, 114, 6, 0.4)" : "rgba(255,255,255,0.15)",
          zIndex: 2,
          transition: "color 0.3s ease",
        }}
      >
        <GripHorizontal size={12} />
      </div>

      {/* Close button - Only visible on hover */}
      <AnimatePresence>
        {hovered && !dragging && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={(e) => {
              e.stopPropagation();
              removeWidget(widget.id);
            }}
            style={{
              position: "absolute",
              top: 8,
              right: 8,
              width: 20,
              height: 20,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(255, 114, 6, 0.15)",
              border: "1px solid rgba(255, 114, 6, 0.3)",
              borderRadius: "50%",
              color: "#ff7206",
              cursor: "pointer",
              zIndex: 10,
              boxShadow: "0 0 8px rgba(255, 114, 6, 0.2)",
            }}
            whileHover={{ 
              background: "rgba(255, 114, 6, 0.25)",
              boxShadow: "0 0 12px rgba(255, 114, 6, 0.4)",
              scale: 1.1
            }}
          >
            <X size={12} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Widget content */}
      <div style={{ width: "100%", height: "100%", paddingTop: 16 }}>
        {children}
      </div>
    </motion.div>
  );
}

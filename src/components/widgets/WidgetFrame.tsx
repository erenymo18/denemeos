"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { GripHorizontal } from "lucide-react";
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
  const [dragging, setDragging] = useState(false);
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
    setMounted(true);
  }, []);

  return (
    <motion.div
      initial={mounted ? false : { scale: 0.85, opacity: 0 }}
      animate={{
        scale: dragging ? 1.025 : 1,
        opacity: 1,
      }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      style={{
        position: "absolute",
        left: widget.position.x,
        top: widget.position.y,
        width: widget.size.w,
        height: widget.size.h,
        zIndex: widget.zIndex,
        background: "rgba(17,17,25,0.72)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        border: dragging
          ? "1px solid rgba(180,120,255,0.4)"
          : "1px solid rgba(255,255,255,0.08)",
        borderRadius: 16,
        boxShadow: dragging
          ? "0 24px 48px rgba(0,0,0,0.55), 0 0 32px rgba(180,120,255,0.18)"
          : "0 8px 32px rgba(0,0,0,0.4)",
        overflow: "hidden",
        userSelect: "none",
        transition: "border-color 0.2s, box-shadow 0.2s",
      }}
    >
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
          color: "rgba(255,255,255,0.18)",
          zIndex: 2,
        }}
      >
        <GripHorizontal size={12} />
      </div>

      {/* Widget content */}
      <div style={{ width: "100%", height: "100%", paddingTop: 16 }}>
        {children}
      </div>
    </motion.div>
  );
}

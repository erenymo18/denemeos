"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap } from "lucide-react";
import { useSpaceStore } from "@/store/space-store";
import { useWindowStore } from "@/store/window-store";
import { useDockContextStore } from "@/store/dock-context-store";

/**
 * Transform Button — aktif Space'in publish ettiği context'i okur,
 * tıklayınca yukarı doğru popover açar. Context yoksa devre dışı.
 */
export function TransformButton() {
  const activeSpace = useSpaceStore((s) => s.activeSpace);
  const focusedId = useWindowStore((s) => s.focusedId);
  const windows = useWindowStore((s) => s.windows);
  const focusedWindow = windows.find((w) => w.id === focusedId);
  // Önce focused window'un space'i, yoksa varsayılan activeSpace
  const effectiveSpace = focusedWindow?.spaceId ?? activeSpace;
  const ctx = useDockContextStore((s) => s.contexts[effectiveSpace]);
  const [open, setOpen] = useState(false);
  const popRef = useRef<HTMLDivElement>(null);

  // Aktif space değişince popover'ı kapat
  useEffect(() => {
    const timer = setTimeout(() => {
      setOpen(false);
    }, 0);
    return () => clearTimeout(timer);
  }, [effectiveSpace]);

  // Dış tıklama → kapat
  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (popRef.current?.contains(e.target as Node)) return;
      const trigger = (e.target as Element).closest("[data-transform-trigger]");
      if (trigger) return;
      setOpen(false);
    }
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, [open]);

  const Icon = ctx?.icon ?? Zap;
  const disabled = !ctx;

  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
      <button
        type="button"
        data-transform-trigger
        aria-label={ctx?.label ?? "Aktif uygulama yok"}
        title={ctx?.label ?? "Aktif uygulama yok"}
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        style={{
          position: "relative",
          width: 40,
          height: 40,
          display: "grid",
          placeItems: "center",
          background: open
            ? "linear-gradient(135deg, rgba(180,120,255,0.22), rgba(34,211,238,0.16))"
            : disabled
            ? "transparent"
            : "rgba(255,255,255,0.04)",
          border: `1px solid ${
            open
              ? "rgba(180,120,255,0.5)"
              : disabled
              ? "rgba(255,255,255,0.06)"
              : "rgba(180,120,255,0.18)"
          }`,
          borderRadius: "var(--radius-md)",
          cursor: disabled ? "not-allowed" : "pointer",
          color: open
            ? "#F1F5F9"
            : disabled
            ? "var(--text-tertiary)"
            : "#C4B5FD",
          opacity: disabled ? 0.45 : 1,
          transition: "all 0.2s var(--ease-out-soft)",
          boxShadow: open ? "0 0 18px rgba(180,120,255,0.35)" : "none",
        }}
      >
        <AnimatePresence mode="wait">
          <motion.span
            key={effectiveSpace}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.18 }}
            style={{ display: "grid", placeItems: "center" }}
          >
            <Icon size={18} strokeWidth={1.75} />
          </motion.span>
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {open && ctx && (
          <motion.div
            ref={popRef}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: "absolute",
              bottom: "calc(100% + 14px)",
              right: 0,
              minWidth: 280,
              maxWidth: 380,
              background: "rgba(10,10,18,0.92)",
              backdropFilter: "blur(24px)",
              WebkitBackdropFilter: "blur(24px)",
              border: "1px solid rgba(180,120,255,0.22)",
              borderRadius: "var(--radius-lg)",
              boxShadow: "0 24px 64px rgba(0,0,0,0.55), 0 0 24px rgba(180,120,255,0.15)",
              padding: 14,
              zIndex: 1000,
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 9,
                fontWeight: 700,
                color: "var(--text-tertiary)",
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                marginBottom: 10,
              }}
            >
              {ctx.label}
            </div>
            {ctx.renderPopover()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

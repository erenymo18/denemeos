"use client";

import { useEffect, useRef, useState } from "react";
import { useSettingsStore } from "@/store/settings-store";
import { motion } from "framer-motion";

export function DesktopSurface({ children }: { children: React.ReactNode }) {
  const cursorVignette = useSettingsStore((s) => s.ambient.cursorVignette);
  const ambientIntensity = useSettingsStore((s) => s.ambient.intensity);
  const ref = useRef<HTMLDivElement>(null);
  const [idle, setIdle] = useState(false);
  const idleTimer = useRef<ReturnType<typeof setTimeout>>(null);

  // Cursor vignette tracking
  useEffect(() => {
    if (!cursorVignette) return;
    const el = ref.current;
    if (!el) return;

    let raf: number;
    function onMove(e: MouseEvent) {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el!.style.setProperty("--cursor-x", `${e.clientX}px`);
        el!.style.setProperty("--cursor-y", `${e.clientY}px`);
      });
    }
    window.addEventListener("mousemove", onMove);
    return () => {
      window.removeEventListener("mousemove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [cursorVignette]);

  // Idle detection (60s)
  useEffect(() => {
    function resetIdle() {
      setIdle(false);
      if (idleTimer.current) clearTimeout(idleTimer.current);
      idleTimer.current = setTimeout(() => setIdle(true), 60000);
    }
    resetIdle();
    window.addEventListener("mousemove", resetIdle);
    window.addEventListener("keydown", resetIdle);
    window.addEventListener("pointerdown", resetIdle);
    return () => {
      window.removeEventListener("mousemove", resetIdle);
      window.removeEventListener("keydown", resetIdle);
      window.removeEventListener("pointerdown", resetIdle);
      if (idleTimer.current) clearTimeout(idleTimer.current);
    };
  }, []);

  return (
    <div
      ref={ref}
      data-idle={idle || undefined}
      style={{
        position: "absolute",
        inset: 0,
        background: "#020205",
        overflow: "hidden",
        transition: "opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
        opacity: idle ? 0.6 : 1,
      }}
    >
      {/* Premium Liquid Glass Living Wallpaper */}
      <div 
        style={{
          position: "absolute",
          inset: 0,
          background: `
            radial-gradient(circle at 20% 30%, rgba(108, 92, 231, 0.08), transparent 50%),
            radial-gradient(circle at 80% 70%, rgba(255, 114, 6, 0.06), transparent 50%),
            radial-gradient(circle at 50% 50%, rgba(139, 92, 246, 0.04), transparent 70%)
          `,
          zIndex: 0
        }} 
      />

      {/* Atmospheric Scanlines & Noise */}
      <div 
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 1px, rgba(255,255,255,0.015) 1px, rgba(255,255,255,0.015) 2px)",
          backgroundSize: "100% 3px",
          pointerEvents: "none",
          zIndex: 1,
          opacity: 0.4
        }} 
      />

      {/* Subtle Moving Light Aura */}
      <motion.div
        animate={{
          scale: ambientIntensity === "off" ? 1 : [1, 1.1, 1],
          opacity: ambientIntensity === "off" 
            ? 0 
            : ambientIntensity === "subtle" 
            ? [0.1, 0.2, 0.1] 
            : [0.3, 0.5, 0.3],
          x: ambientIntensity === "off" ? 0 : [-20, 20, -20],
          y: ambientIntensity === "off" ? 0 : [-20, 20, -20],
        }}
        transition={{ 
          duration: ambientIntensity === "subtle" ? 20 : 10, 
          repeat: Infinity, 
          ease: "linear" 
        }}
        style={{
          position: "absolute",
          top: "20%",
          left: "30%",
          width: "40vw",
          height: "40vw",
          background: "radial-gradient(circle, rgba(180, 120, 255, 0.05), transparent 70%)",
          filter: "blur(60px)",
          zIndex: 0,
          pointerEvents: "none",
        }}
      />

      {/* Technical HUD Frame */}
      <div
        style={{
          position: "absolute",
          inset: 20,
          border: "1px solid rgba(255,255,255,0.03)",
          borderRadius: "var(--radius-xl)",
          pointerEvents: "none",
          zIndex: 2,
        }}
      >
        {/* Corners */}
        <div style={{ position: "absolute", top: -1, left: -1, width: 20, height: 20, borderTop: "2px solid var(--accent-orange)", borderLeft: "2px solid var(--accent-orange)", borderRadius: "12px 0 0 0", opacity: 0.6 }} />
        <div style={{ position: "absolute", top: -1, right: -1, width: 20, height: 20, borderTop: "2px solid var(--accent-orange)", borderRight: "2px solid var(--accent-orange)", borderRadius: "0 12px 0 0", opacity: 0.6 }} />
        <div style={{ position: "absolute", bottom: -1, left: -1, width: 20, height: 20, borderBottom: "2px solid var(--accent-orange)", borderLeft: "2px solid var(--accent-orange)", borderRadius: "0 0 0 12px", opacity: 0.6 }} />
        <div style={{ position: "absolute", bottom: -1, right: -1, width: 20, height: 20, borderBottom: "2px solid var(--accent-orange)", borderRight: "2px solid var(--accent-orange)", borderRadius: "0 0 12px 0", opacity: 0.6 }} />

        {/* HUD Data Labels */}
        <div style={{ position: "absolute", top: 12, left: 24, display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 4, height: 4, borderRadius: "50%", background: "var(--accent-orange)", boxShadow: "0 0 8px var(--accent-orange)" }} />
          <span style={{ fontSize: 9, fontFamily: "var(--font-mono)", color: "var(--text-secondary)", letterSpacing: "0.2em", textTransform: "uppercase" }}>
            Neural_Shell // System_Live
          </span>
        </div>
        <div style={{ position: "absolute", bottom: 12, right: 24, fontSize: 8, fontFamily: "var(--font-mono)", color: "var(--text-tertiary)", letterSpacing: "0.1em" }}>
          AI_OS // CORE_VERSION_0.4.2_GENESIS
        </div>
      </div>

      {/* Cursor Light Effect */}
      {cursorVignette && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background: "radial-gradient(500px circle at var(--cursor-x, 50%) var(--cursor-y, 50%), rgba(255, 114, 6, 0.03), transparent 65%)",
            zIndex: 1,
          }}
        />
      )}

      {/* Content Layer */}
      <div style={{ position: "relative", zIndex: 10, width: "100%", height: "100%" }}>
        {children}
      </div>
    </div>
  );
}

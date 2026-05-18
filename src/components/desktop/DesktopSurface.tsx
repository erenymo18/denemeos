"use client";

import { useEffect, useRef, useState } from "react";
import { useSettingsStore } from "@/store/settings-store";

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
        background: "var(--desktop-bg-gradient)",
        overflow: "hidden",
        transition: "opacity 0.5s ease",
        opacity: idle ? "var(--ambient-idle-opacity)" : 1,
      }}
    >
      {/* Cursor vignette radial light */}
      {cursorVignette && ambientIntensity !== "off" && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background: "radial-gradient(600px circle at var(--cursor-x, 50%) var(--cursor-y, 50%), rgba(108, 92, 231, 0.04), transparent 60%)",
            zIndex: 0,
          }}
        />
      )}

      {/* Noise overlay (migrated from NoiseOverlay) */}
      <svg
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          opacity: ambientIntensity === "off" ? 0 : ambientIntensity === "subtle" ? 0.02 : 0.035,
          mixBlendMode: "overlay",
          zIndex: 1,
        }}
      >
        <filter id="aios-noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#aios-noise)" />
      </svg>

      {/* HUD corners */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 2,
        }}
      >
        {(["tl", "tr", "bl", "br"] as const).map((corner) => {
          const base: React.CSSProperties = { position: "absolute", width: 18, height: 18, opacity: 0.45 };
          const c: React.CSSProperties = (() => {
            if (corner === "tl") return { top: 10, left: 10, borderTop: "1px solid var(--accent-end)", borderLeft: "1px solid var(--accent-end)" };
            if (corner === "tr") return { top: 10, right: 10, borderTop: "1px solid var(--accent-end)", borderRight: "1px solid var(--accent-end)" };
            if (corner === "bl") return { bottom: 10, left: 10, borderBottom: "1px solid var(--accent-end)", borderLeft: "1px solid var(--accent-end)" };
            return { bottom: 10, right: 10, borderBottom: "1px solid var(--accent-end)", borderRight: "1px solid var(--accent-end)" };
          })();
          return <div key={corner} style={{ ...base, ...c }} />;
        })}
        <div style={{ position: "absolute", top: 14, left: 40, fontSize: 9, fontFamily: "var(--font-mono)", color: "var(--text-tertiary)", letterSpacing: "0.12em" }}>
          AIOS // DESKTOP
        </div>
        <div style={{ position: "absolute", bottom: 14, right: 40, fontSize: 9, fontFamily: "var(--font-mono)", color: "var(--text-tertiary)", letterSpacing: "0.12em" }}>
          KERNEL_v0.2_OS
        </div>
      </div>

      {/* Content (WindowLayer, DesktopIconGrid passed as children) */}
      <div style={{ position: "relative", zIndex: 3, width: "100%", height: "100%" }}>
        {children}
      </div>
    </div>
  );
}

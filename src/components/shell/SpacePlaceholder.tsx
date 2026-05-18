"use client";

import { motion } from "framer-motion";
import type { SpaceDef } from "@/lib/spaces";

interface SpacePlaceholderProps {
  space: SpaceDef;
}

export function SpacePlaceholder({ space }: SpacePlaceholderProps) {
  const Icon = space.icon;
  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.995 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.005 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      style={{
        width: "100%",
        height: "100%",
        display: "grid",
        placeItems: "center",
        position: "relative",
        overflow: "hidden",
        background: `radial-gradient(circle at 50% 35%, rgba(${space.glowRgb}, 0.10), transparent 60%), var(--bg-base)`,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20, maxWidth: 480, textAlign: "center", padding: "0 24px" }}>
        <div
          aria-hidden
          style={{
            width: 88,
            height: 88,
            borderRadius: "var(--radius-2xl)",
            display: "grid",
            placeItems: "center",
            background: "var(--bg-surface)",
            border: "1px solid var(--border-default)",
            color: space.glowVar,
            boxShadow: `0 0 40px rgba(${space.glowRgb}, 0.25), inset 0 0 24px rgba(${space.glowRgb}, 0.10)`,
          }}
        >
          <Icon size={36} strokeWidth={1.5} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h1
            style={{
              fontSize: "var(--text-2xl)",
              fontWeight: 600,
              color: "var(--text-primary)",
              letterSpacing: "-0.01em",
            }}
          >
            {space.label}
          </h1>
          <p
            style={{
              fontSize: "var(--text-sm)",
              color: "var(--text-secondary)",
              fontFamily: "var(--font-mono)",
              letterSpacing: "0.06em",
            }}
          >
            {space.tagline}
          </p>
        </div>

        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 14px",
            background: "var(--bg-surface)",
            border: "1px solid var(--border-default)",
            borderRadius: "var(--radius-full)",
            fontSize: "var(--text-xs)",
            color: "var(--text-tertiary)",
            fontFamily: "var(--font-mono)",
            letterSpacing: "0.06em",
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: "var(--radius-full)", background: space.glowVar, boxShadow: `0 0 8px ${space.glowVar}` }} />
          STEP 2 · INCOMING
        </div>
      </div>

      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 24,
          border: "1px dashed var(--border-subtle)",
          borderRadius: "var(--radius-xl)",
          pointerEvents: "none",
        }}
      />
    </motion.section>
  );
}

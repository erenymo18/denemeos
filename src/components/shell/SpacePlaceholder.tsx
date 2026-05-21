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
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      style={{
        width: "100%",
        height: "100%",
        display: "grid",
        placeItems: "center",
        position: "relative",
        overflow: "hidden",
        background: `radial-gradient(circle at 50% 35%, rgba(${space.glowRgb}, 0.15), transparent 70%), var(--bg-base)`,
      }}
    >
      <div style={{ 
        display: "flex", 
        flexDirection: "column", 
        alignItems: "center", 
        gap: 24, 
        maxWidth: 480, 
        textAlign: "center", 
        padding: "0 24px",
        position: "relative",
        zIndex: 2
      }}>
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6, type: "spring" }}
          style={{
            width: 100,
            height: 100,
            borderRadius: "32px",
            display: "grid",
            placeItems: "center",
            background: "rgba(255, 255, 255, 0.03)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            color: space.glowVar,
            boxShadow: `0 0 50px rgba(${space.glowRgb}, 0.3), inset 0 0 20px rgba(${space.glowRgb}, 0.1)`,
            backdropFilter: "blur(10px)",
          }}
        >
          <Icon size={40} strokeWidth={1.5} />
        </motion.div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h1
            style={{
              fontSize: "32px",
              fontWeight: 700,
              color: "var(--text-primary)",
              letterSpacing: "-0.02em",
              textShadow: "0 0 30px rgba(255,255,255,0.1)"
            }}
          >
            {space.label}
          </h1>
          <p
            style={{
              fontSize: "12px",
              color: "var(--text-secondary)",
              fontFamily: "var(--font-mono)",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              opacity: 0.8
            }}
          >
            {space.tagline}
          </p>
        </div>

        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 20px",
            background: "rgba(255, 114, 6, 0.05)",
            border: "1px solid rgba(255, 114, 6, 0.15)",
            borderRadius: "var(--radius-full)",
            fontSize: "10px",
            color: "var(--accent-orange)",
            fontFamily: "var(--font-mono)",
            letterSpacing: "0.15em",
            fontWeight: 600
          }}
        >
          <span style={{ 
            width: 6, 
            height: 6, 
            borderRadius: "50%", 
            background: "var(--accent-orange)", 
            boxShadow: "0 0 10px var(--accent-orange)" 
          }} />
          STATION_ACTIVE // {space.id.toUpperCase()}
        </motion.div>
      </div>

      {/* Decorative Grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
          maskImage: "radial-gradient(circle at 50% 35%, black, transparent 80%)",
          WebkitMaskImage: "radial-gradient(circle at 50% 35%, black, transparent 80%)",
        }}
      />
    </motion.section>
  );
}

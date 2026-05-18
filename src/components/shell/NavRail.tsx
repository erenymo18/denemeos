"use client";

import { SPACES, type SpaceId } from "@/lib/spaces";
import { useSpaceStore } from "@/store/space-store";
import { useState } from "react";

export function NavRail() {
  const activeSpace = useSpaceStore((s) => s.activeSpace);
  const setActiveSpace = useSpaceStore((s) => s.setActiveSpace);
  const [hovered, setHovered] = useState<SpaceId | null>(null);

  return (
    <nav
      aria-label="Space navigator"
      style={{
        width: "var(--nav-width)",
        height: "100vh",
        background: "var(--bg-surface)",
        borderRight: "1px solid var(--border-default)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: 18,
        paddingBottom: 18,
        gap: 6,
        position: "relative",
        zIndex: 50,
      }}
    >
      <div
        aria-hidden
        style={{
          width: 28,
          height: 28,
          borderRadius: "var(--radius-md)",
          background: "var(--accent-gradient)",
          marginBottom: 12,
          boxShadow: "0 0 18px rgba(108, 92, 231, 0.35)",
        }}
      />

      {SPACES.map((space) => {
        const Icon = space.icon;
        const isActive = activeSpace === space.id;
        const isHover = hovered === space.id;
        return (
          <div key={space.id} style={{ position: "relative" }}>
            <button
              type="button"
              onClick={() => setActiveSpace(space.id)}
              onMouseEnter={() => setHovered(space.id)}
              onMouseLeave={() => setHovered(null)}
              aria-label={`${space.label} (Ctrl+${space.kbd})`}
              aria-current={isActive ? "page" : undefined}
              style={{
                width: 40,
                height: 40,
                borderRadius: "var(--radius-md)",
                background: isActive ? "var(--bg-elevated)" : "transparent",
                border: isActive ? "1px solid rgba(255,255,255,0.10)" : "1px solid transparent",
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
                color: isActive ? space.glowVar : "var(--text-secondary)",
                transition: "all var(--duration-base) var(--ease-default)",
                boxShadow: isActive ? `inset 0 0 18px rgba(${space.glowRgb}, 0.12)` : "none",
              }}
            >
              <Icon size={18} strokeWidth={1.75} />
              {isActive && (
                <span
                  aria-hidden
                  style={{
                    position: "absolute",
                    left: -1,
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: 2,
                    height: 22,
                    background: space.glowVar,
                    borderRadius: 2,
                    boxShadow: `0 0 8px ${space.glowVar}`,
                  }}
                />
              )}
            </button>

            {isHover && (
              <div
                role="tooltip"
                style={{
                  position: "absolute",
                  left: 52,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--border-default)",
                  borderRadius: "var(--radius-md)",
                  padding: "6px 10px",
                  fontSize: "var(--text-xs)",
                  whiteSpace: "nowrap",
                  pointerEvents: "none",
                  boxShadow: "var(--shadow-md)",
                  zIndex: 60,
                }}
              >
                <span style={{ color: "var(--text-primary)" }}>{space.label}</span>
                <span style={{ color: "var(--text-tertiary)", marginLeft: 8, fontFamily: "var(--font-mono)" }}>
                  ⌘{space.kbd}
                </span>
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

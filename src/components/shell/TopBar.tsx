"use client";

import { Bell, Command, User } from "lucide-react";
import { useSpaceStore } from "@/store/space-store";
import { SPACE_BY_ID } from "@/lib/spaces";

interface TopBarProps {
  onOpenPalette: () => void;
}

export function TopBar({ onOpenPalette }: TopBarProps) {
  const activeSpace = useSpaceStore((s) => s.activeSpace);
  const space = SPACE_BY_ID[activeSpace];

  return (
    <header
      style={{
        height: "var(--topbar-height)",
        background: "rgba(2, 2, 5, 0.2)",
        backdropFilter: "blur(8px)",
        borderBottom: "1px solid var(--border-subtle)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 24px",
        gap: 16,
        position: "relative",
        zIndex: 40,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--accent-orange)", textTransform: "uppercase", letterSpacing: "0.15em" }}>
              {space.label}
            </span>
            <span style={{ width: 1, height: 10, background: "var(--border-default)" }} />
            <span style={{ fontSize: "10px", color: "var(--text-tertiary)", fontFamily: "var(--font-mono)", textTransform: "lowercase" }}>
              {space.tagline}
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <button
          type="button"
          onClick={onOpenPalette}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            height: 32,
            padding: "0 12px",
            background: "rgba(255, 255, 255, 0.03)",
            border: "1px solid var(--border-default)",
            borderRadius: "var(--radius-md)",
            color: "var(--text-secondary)",
            fontSize: "11px",
            fontWeight: 500,
            cursor: "pointer",
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--accent-orange)"; e.currentTarget.style.color = "var(--text-primary)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border-default)"; e.currentTarget.style.color = "var(--text-secondary)"; }}
        >
          <Command size={14} />
          <span style={{ letterSpacing: "0.02em" }}>Command Palette</span>
          <div style={{ display: "flex", gap: 2, opacity: 0.5 }}>
            <span style={{ background: "rgba(255,255,255,0.1)", padding: "1px 4px", borderRadius: 3 }}>⌘</span>
            <span style={{ background: "rgba(255,255,255,0.1)", padding: "1px 4px", borderRadius: 3 }}>K</span>
          </div>
        </button>

        <div style={{ width: 1, height: 16, background: "var(--border-subtle)" }} />

        <button
          type="button"
          style={{
            width: 32,
            height: 32,
            background: "transparent",
            borderRadius: "var(--radius-md)",
            display: "grid",
            placeItems: "center",
            color: "var(--text-tertiary)",
            cursor: "pointer",
          }}
        >
          <Bell size={16} />
        </button>

        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: "var(--bg-elevated)",
            border: "1px solid var(--border-default)",
            display: "grid",
            placeItems: "center",
            color: "var(--text-secondary)",
            overflow: "hidden",
          }}
        >
          <User size={18} />
        </div>
      </div>
    </header>
  );
}

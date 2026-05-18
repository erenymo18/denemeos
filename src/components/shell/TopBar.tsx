"use client";

import { Bell, Command } from "lucide-react";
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
        background: "var(--bg-base)",
        borderBottom: "1px solid var(--border-default)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 18px",
        gap: 16,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
        <span
          aria-hidden
          style={{
            width: 8,
            height: 8,
            borderRadius: "var(--radius-full)",
            background: space.glowVar,
            boxShadow: `0 0 10px ${space.glowVar}`,
          }}
        />
        <span style={{ fontSize: "var(--text-base)", fontWeight: 500, color: "var(--text-primary)" }}>
          {space.label}
        </span>
        <span style={{ fontSize: "var(--text-xs)", color: "var(--text-tertiary)", fontFamily: "var(--font-mono)", letterSpacing: "0.06em" }}>
          / {space.tagline}
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <button
          type="button"
          onClick={onOpenPalette}
          aria-label="Open command palette (Ctrl+K)"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            height: 30,
            padding: "0 10px",
            background: "var(--bg-surface)",
            border: "1px solid var(--border-default)",
            borderRadius: "var(--radius-md)",
            color: "var(--text-secondary)",
            fontSize: "var(--text-xs)",
            cursor: "pointer",
            transition: "border-color var(--duration-base) var(--ease-default)",
          }}
        >
          <Command size={12} strokeWidth={1.75} />
          <span>Quick switch</span>
          <span style={{ fontFamily: "var(--font-mono)", color: "var(--text-tertiary)" }}>⌘K</span>
        </button>

        <button
          type="button"
          aria-label="Notifications (none)"
          disabled
          style={{
            width: 30,
            height: 30,
            background: "transparent",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--radius-md)",
            display: "grid",
            placeItems: "center",
            color: "var(--text-tertiary)",
            cursor: "not-allowed",
          }}
        >
          <Bell size={13} strokeWidth={1.75} />
        </button>

        <div
          aria-hidden
          style={{
            width: 26,
            height: 26,
            borderRadius: "var(--radius-full)",
            background: "var(--accent-gradient)",
            opacity: 0.8,
          }}
        />
      </div>
    </header>
  );
}

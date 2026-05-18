"use client";

import { type LucideIcon } from "lucide-react";
import { useWindowStore } from "@/store/window-store";
import { useSettingsStore } from "@/store/settings-store";
import type { SpaceId } from "@/lib/spaces";

interface DockIconProps {
  id: SpaceId | "settings";
  label: string;
  icon: LucideIcon;
  glowColor: string;
  onClick: () => void;
}

export function DockIcon({ id, label, icon: Icon, glowColor, onClick }: DockIconProps) {
  const windows = useWindowStore((s) => s.windows);
  const focusedId = useWindowStore((s) => s.focusedId);
  const motion = useSettingsStore((s) => s.motion);

  const isRunning = id !== "settings" && windows.some((w) => w.spaceId === id && !w.minimized);
  const focusedWindow = windows.find((w) => w.id === focusedId);
  const isActive = id !== "settings" && focusedWindow?.spaceId === id;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      style={{
        position: "relative",
        width: 44,
        height: 44,
        display: "grid",
        placeItems: "center",
        background: isActive ? "rgba(255,255,255,0.06)" : "transparent",
        border: "none",
        borderRadius: "var(--radius-md)",
        cursor: "pointer",
        color: isActive ? glowColor : "var(--text-secondary)",
        transition: "all 0.2s ease",
        animation: motion ? "breathe var(--ambient-pulse-duration) ease-in-out infinite" : "none",
      }}
    >
      <Icon size={20} strokeWidth={1.75} />

      {/* Running indicator dot */}
      {isRunning && (
        <span
          style={{
            position: "absolute",
            bottom: 2,
            left: "50%",
            transform: "translateX(-50%)",
            width: isActive ? 12 : 4,
            height: 2,
            borderRadius: 2,
            background: isActive ? glowColor : "var(--text-tertiary)",
            transition: "all 0.2s ease",
          }}
        />
      )}
    </button>
  );
}

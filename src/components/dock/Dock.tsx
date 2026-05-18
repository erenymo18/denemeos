"use client";

import { useSettingsStore, type DockPosition } from "@/store/settings-store";
import { useWindowStore } from "@/store/window-store";
import { SPACES } from "@/lib/spaces";
import { DockIcon } from "./DockIcon";

export function Dock() {
  const position = useSettingsStore((s) => s.dock.position);
  const bringSpaceToFront = useWindowStore((s) => s.bringSpaceToFront);

  const isHorizontal = position === "bottom" || position === "top";
  const posStyle = getDockPositionStyle(position);

  return (
    <nav
      aria-label="Application dock"
      style={{
        position: "fixed",
        ...posStyle,
        zIndex: 900,
        display: "flex",
        flexDirection: isHorizontal ? "row" : "column",
        alignItems: "center",
        gap: 4,
        padding: isHorizontal ? "6px 12px" : "12px 6px",
        background: "var(--dock-bg)",
        backdropFilter: "blur(var(--glass-blur))",
        border: "1px solid var(--dock-border)",
        borderRadius: "var(--radius-xl)",
        boxShadow: "var(--shadow-lg)",
        transition: "all 0.3s var(--ease-out-soft)",
      }}
    >
      {SPACES.filter((s) => s.id === "desktop" || s.id === "genesis").map((space) => (
        <DockIcon
          key={space.id}
          id={space.id}
          label={space.label}
          icon={space.icon}
          glowColor={space.glowVar}
          onClick={() => bringSpaceToFront(space.id)}
        />
      ))}
    </nav>
  );
}

function getDockPositionStyle(position: DockPosition): React.CSSProperties {
  switch (position) {
    case "bottom":
      return { bottom: 12, left: "50%", transform: "translateX(-50%)" };
    case "top":
      return { top: 12, left: "50%", transform: "translateX(-50%)" };
    case "left":
      return { left: 12, top: "50%", transform: "translateY(-50%)" };
    case "right":
      return { right: 12, top: "50%", transform: "translateY(-50%)" };
    default:
      return { bottom: 12, left: "50%", transform: "translateX(-50%)" };
  }
}

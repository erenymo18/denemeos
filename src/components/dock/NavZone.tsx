"use client";

import { useWindowStore } from "@/store/window-store";
import { SPACES } from "@/lib/spaces";
import { DockIcon } from "./DockIcon";

export function NavZone() {
  const bringSpaceToFront = useWindowStore((s) => s.bringSpaceToFront);

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
      {SPACES.map((space) => (
        <DockIcon
          key={space.id}
          id={space.id}
          label={space.label}
          icon={space.icon}
          glowColor={space.glowVar}
          onClick={() => bringSpaceToFront(space.id)}
        />
      ))}
    </div>
  );
}

"use client";

import { useDesktopStore } from "@/store/desktop-store";
import { useWindowStore } from "@/store/window-store";
import type { SpaceId } from "@/lib/spaces";

export function DesktopIconGrid() {
  const items = useDesktopStore((s) => s.items);
  const openWindow = useWindowStore((s) => s.open);

  function handleDoubleClick(id: string) {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    if (item.kind === "app" && item.payload?.spaceId) {
      openWindow(item.payload.spaceId as SpaceId);
    }
    // Other kinds: stub for Step 2+
  }

  if (items.length === 0) {
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "grid",
          placeItems: "center",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            textAlign: "center",
            color: "var(--text-tertiary)",
            fontFamily: "var(--font-mono)",
            fontSize: "var(--text-xs)",
            letterSpacing: "0.1em",
            opacity: 0.7,
          }}
        >
          <p style={{ margin: 0 }}>Right-click or ⌘N to create</p>
          <p style={{ margin: "4px 0 0", opacity: 0.6 }}>Desktop is empty</p>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        padding: 24,
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, 80px)",
        gridTemplateRows: "repeat(auto-fill, 80px)",
        gap: 8,
        alignContent: "start",
      }}
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onDoubleClick={() => handleDoubleClick(item.id)}
          aria-label={`Open ${item.name}`}
          style={{
            width: 80,
            height: 80,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            background: "transparent",
            border: "none",
            borderRadius: "var(--radius-md)",
            cursor: "pointer",
            color: "var(--text-primary)",
            transition: "background 0.15s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(255,255,255,0.04)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: "var(--radius-md)",
              background: "rgba(255,255,255,0.05)",
              display: "grid",
              placeItems: "center",
              fontSize: 18,
            }}
          >
            {item.kind === "folder" ? "📁" : item.kind === "app" ? "⚡" : item.kind === "note" ? "📝" : "🔗"}
          </div>
          <span
            style={{
              fontSize: 10,
              maxWidth: 72,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {item.name}
          </span>
        </button>
      ))}
    </div>
  );
}

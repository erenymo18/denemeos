"use client";

import { useEffect } from "react";
import { LayoutGrid } from "lucide-react";
import { WidgetCanvas } from "@/components/widgets/WidgetCanvas";
import { useDockContextStore } from "@/store/dock-context-store";
import { useWidgetsStore } from "@/store/widgets-store";
import { WIDGET_REGISTRY } from "@/lib/widgets/registry";

function WidgetPicker() {
  const addWidget = useWidgetsStore((s) => s.addWidget);
  const types = Object.values(WIDGET_REGISTRY);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <p
        style={{
          fontSize: 11,
          color: "var(--text-secondary)",
          fontFamily: "var(--font-mono)",
          lineHeight: 1.5,
        }}
      >
        Masaüstüne widget ekle.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {types.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() =>
              addWidget(t.id, { x: 80 + Math.random() * 120, y: 80 + Math.random() * 80 }, t.defaultSize)
            }
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "8px 12px",
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 8,
              color: "var(--text-primary)",
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              cursor: "pointer",
              transition: "background 0.15s, border-color 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(180,120,255,0.10)";
              e.currentTarget.style.borderColor = "rgba(180,120,255,0.3)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.04)";
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
            }}
          >
            <span>{t.label}</span>
            <span style={{ opacity: 0.4, fontSize: 9 }}>+</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function DesktopSpace() {
  const registerContext = useDockContextStore((s) => s.registerContext);
  const unregisterContext = useDockContextStore((s) => s.unregisterContext);

  useEffect(() => {
    registerContext({
      spaceId: "desktop",
      label: "Widget Ekle",
      icon: LayoutGrid,
      renderPopover: () => <WidgetPicker />,
    });
    return () => unregisterContext("desktop");
  }, [registerContext, unregisterContext]);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <WidgetCanvas />
    </div>
  );
}

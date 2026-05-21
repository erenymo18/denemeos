"use client";

import { useEffect, useRef } from "react";
import { useWidgetsStore } from "@/store/widgets-store";
import { getWidgetType, WIDGET_REGISTRY } from "@/lib/widgets/registry";
import { WidgetFrame } from "./WidgetFrame";

export function WidgetCanvas() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const widgets = useWidgetsStore((s) => s.widgets);
  const addWidget = useWidgetsStore((s) => s.addWidget);

  // İlk açılışta boşsa bir Clock widget seed et
  useEffect(() => {
    if (Object.keys(useWidgetsStore.getState().widgets).length === 0) {
      const clock = WIDGET_REGISTRY.clock;
      addWidget("clock", { x: 60, y: 60 }, clock.defaultSize);
      
      const system = WIDGET_REGISTRY.system;
      addWidget("system", { x: 60, y: 200 }, system.defaultSize);

      const notes = WIDGET_REGISTRY.notes;
      addWidget("notes", { x: 360, y: 60 }, notes.defaultSize);
    }
  }, [addWidget]);

  const list = Object.values(widgets);

  return (
    <div
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
      }}
    >
      {list.length === 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            color: "var(--text-tertiary)",
            fontFamily: "var(--font-mono)",
            fontSize: 11,
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            opacity: 0.4,
          }}
        >
          {"Widget Yok — Dock'tan Ekle"}
        </div>
      )}
      {list.map((w) => {
        const type = getWidgetType(w.typeId);
        if (!type) return null;
        const Comp = type.Component;
        return (
          <WidgetFrame key={w.id} widget={w} canvasRef={canvasRef}>
            <Comp id={w.id} />
          </WidgetFrame>
        );
      })}
    </div>
  );
}

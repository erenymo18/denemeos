"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { WidgetInstance, WidgetPosition, WidgetSize } from "@/lib/widgets/types";

interface WidgetsState {
  widgets: Record<string, WidgetInstance>;
  order: string[];                  // z-stack order, son = en önde
  topZ: number;

  addWidget: (typeId: string, position: WidgetPosition, size: WidgetSize) => string;
  removeWidget: (id: string) => void;
  moveWidget: (id: string, position: WidgetPosition) => void;
  bringToFront: (id: string) => void;
  resetAll: () => void;
}

function genId(): string {
  return `w-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export const useWidgetsStore = create<WidgetsState>()(
  persist(
    (set, get) => ({
      widgets: {},
      order: [],
      topZ: 1,

      addWidget: (typeId, position, size) => {
        const id = genId();
        const z = get().topZ + 1;
        set((s) => ({
          widgets: {
            ...s.widgets,
            [id]: { id, typeId, position, size, zIndex: z },
          },
          order: [...s.order, id],
          topZ: z,
        }));
        return id;
      },

      removeWidget: (id) =>
        set((s) => {
          const next = { ...s.widgets };
          delete next[id];
          return { widgets: next, order: s.order.filter((w) => w !== id) };
        }),

      moveWidget: (id, position) =>
        set((s) => {
          const w = s.widgets[id];
          if (!w) return s;
          return { widgets: { ...s.widgets, [id]: { ...w, position } } };
        }),

      bringToFront: (id) =>
        set((s) => {
          const w = s.widgets[id];
          if (!w) return s;
          const z = s.topZ + 1;
          return {
            widgets: { ...s.widgets, [id]: { ...w, zIndex: z } },
            order: [...s.order.filter((x) => x !== id), id],
            topZ: z,
          };
        }),

      resetAll: () => set({ widgets: {}, order: [], topZ: 1 }),
    }),
    {
      name: "aios:widgets:v1",
    }
  )
);

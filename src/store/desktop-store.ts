"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
// SpaceId used in payload.spaceId for "app" kind items (Step 2+)

export type DesktopItemKind = "folder" | "app" | "shortcut" | "note";

export interface DesktopItem {
  id: string;
  kind: DesktopItemKind;
  name: string;
  icon?: string;
  position: { x: number; y: number };
  payload?: Record<string, unknown>;
  createdAt: number;
}

interface DesktopState {
  items: DesktopItem[];
  add: (item: Omit<DesktopItem, "id" | "createdAt">) => string;
  remove: (id: string) => void;
  move: (id: string, position: { x: number; y: number }) => void;
  rename: (id: string, name: string) => void;
}

function generateId(): string {
  return `dsk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export const useDesktopStore = create<DesktopState>()(
  persist(
    (set) => ({
      items: [],

      add: (item) => {
        const id = generateId();
        set((s) => ({
          items: [...s.items, { ...item, id, createdAt: Date.now() }],
        }));
        return id;
      },

      remove: (id) => {
        set((s) => ({ items: s.items.filter((i) => i.id !== id) }));
      },

      move: (id, position) => {
        set((s) => ({
          items: s.items.map((i) => (i.id === id ? { ...i, position } : i)),
        }));
      },

      rename: (id, name) => {
        set((s) => ({
          items: s.items.map((i) => (i.id === id ? { ...i, name } : i)),
        }));
      },
    }),
    { name: "aios:desktop:v1" }
  )
);

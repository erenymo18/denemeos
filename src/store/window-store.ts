"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SpaceId } from "@/lib/spaces";

export type WindowMode =
  | "focused"
  | "tiled-left"
  | "tiled-right"
  | "tiled-tl"
  | "tiled-tr"
  | "tiled-bl"
  | "tiled-br"
  | "window";

export interface WindowInstance {
  id: string;
  spaceId: SpaceId;
  mode: WindowMode;
  position: { x: number; y: number };
  size: { w: number; h: number };
  zIndex: number;
  minimized: boolean;
  title?: string;
  createdAt: number;
}

interface WindowState {
  windows: WindowInstance[];
  focusedId: string | null;
  nextZ: number;
  open: (spaceId: SpaceId, opts?: Partial<Pick<WindowInstance, "mode" | "position" | "size" | "title">>) => string;
  close: (id: string) => void;
  focus: (id: string) => void;
  setMode: (id: string, mode: WindowMode) => void;
  move: (id: string, position: { x: number; y: number }) => void;
  resize: (id: string, size: { w: number; h: number }) => void;
  minimize: (id: string) => void;
  restore: (id: string) => void;
  cycleNext: () => void;
  bringSpaceToFront: (spaceId: SpaceId) => void;
  closeAll: () => void;
  minimizeAll: () => void;
  restoreAll: () => void;
}

function generateId(): string {
  return `win_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export const useWindowStore = create<WindowState>()(
  persist(
    (set, get) => ({
      windows: [],
      focusedId: null,
      nextZ: 1,

      open: (spaceId, opts) => {
        const state = get();
        // In focused mode, if same space already open in focused mode, just focus it
        const mode = opts?.mode ?? "focused";
        if (mode === "focused") {
          const existing = state.windows.find(
            (w) => w.spaceId === spaceId && w.mode === "focused" && !w.minimized
          );
          if (existing) {
            get().focus(existing.id);
            return existing.id;
          }
        }

        const id = generateId();
        const z = state.nextZ;
        const win: WindowInstance = {
          id,
          spaceId,
          mode,
          position: opts?.position ?? { x: 100 + (state.windows.length * 30) % 200, y: 80 + (state.windows.length * 30) % 150 },
          size: opts?.size ?? { w: 720, h: 520 },
          zIndex: z,
          minimized: false,
          title: opts?.title,
          createdAt: Date.now(),
        };

        set({
          windows: [...state.windows, win],
          focusedId: id,
          nextZ: z + 1,
        });
        return id;
      },

      close: (id) => {
        set((s) => {
          const windows = s.windows.filter((w) => w.id !== id);
          const focusedId = s.focusedId === id
            ? (windows.length > 0 ? windows[windows.length - 1].id : null)
            : s.focusedId;
          return { windows, focusedId };
        });
      },

      focus: (id) => {
        set((s) => {
          const z = s.nextZ;
          return {
            windows: s.windows.map((w) =>
              w.id === id ? { ...w, zIndex: z, minimized: false } : w
            ),
            focusedId: id,
            nextZ: z + 1,
          };
        });
      },

      setMode: (id, mode) => {
        set((s) => ({
          windows: s.windows.map((w) => (w.id === id ? { ...w, mode } : w)),
        }));
      },

      move: (id, position) => {
        set((s) => ({
          windows: s.windows.map((w) => (w.id === id ? { ...w, position } : w)),
        }));
      },

      resize: (id, size) => {
        set((s) => ({
          windows: s.windows.map((w) => (w.id === id ? { ...w, size } : w)),
        }));
      },

      minimize: (id) => {
        set((s) => ({
          windows: s.windows.map((w) => (w.id === id ? { ...w, minimized: true } : w)),
          focusedId: s.focusedId === id
            ? (s.windows.find((w) => w.id !== id && !w.minimized)?.id ?? null)
            : s.focusedId,
        }));
      },

      restore: (id) => {
        const state = get();
        const z = state.nextZ;
        set({
          windows: state.windows.map((w) =>
            w.id === id ? { ...w, minimized: false, zIndex: z } : w
          ),
          focusedId: id,
          nextZ: z + 1,
        });
      },

      cycleNext: () => {
        const state = get();
        const visible = state.windows.filter((w) => !w.minimized);
        if (visible.length <= 1) return;
        const currentIdx = visible.findIndex((w) => w.id === state.focusedId);
        const nextIdx = (currentIdx + 1) % visible.length;
        get().focus(visible[nextIdx].id);
      },

      bringSpaceToFront: (spaceId) => {
        const state = get();
        const existing = state.windows.find((w) => w.spaceId === spaceId && !w.minimized);
        if (existing) {
          get().focus(existing.id);
        } else {
          const minimized = state.windows.find((w) => w.spaceId === spaceId && w.minimized);
          if (minimized) {
            get().restore(minimized.id);
          } else {
            get().open(spaceId);
          }
        }
      },

      closeAll: () => set({ windows: [], focusedId: null }),
      minimizeAll: () => set((s) => ({
        windows: s.windows.map((w) => ({ ...w, minimized: true })),
        focusedId: null,
      })),
      restoreAll: () => {
        const state = get();
        set({
          windows: state.windows.map((w) => ({ ...w, minimized: false })),
          focusedId: state.windows[state.windows.length - 1]?.id ?? null,
        });
      },
    }),
    {
      name: "aios:windows:v1",
      partialize: (state) => ({
        windows: state.windows.map((w) => ({
          id: w.id,
          spaceId: w.spaceId,
          mode: w.mode,
          position: w.position,
          size: w.size,
          zIndex: w.zIndex,
          minimized: false, // Reset minimized on reload
          title: w.title,
          createdAt: w.createdAt,
        })),
        focusedId: state.focusedId,
        nextZ: state.nextZ,
      }),
    }
  )
);

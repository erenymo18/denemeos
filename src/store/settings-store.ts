"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type DockPosition = "bottom" | "left" | "right" | "top";
export type Density = "compact" | "comfortable" | "spacious";
export type AmbientIntensity = "off" | "subtle" | "lively";

export interface SettingsState {
  dock: { position: DockPosition; size: number; autoHide: boolean };
  motion: boolean;
  density: Density;
  ambient: { intensity: AmbientIntensity; cursorVignette: boolean };
  accent: { start: string; end: string };
  reducedMotion: boolean;
  setDockPosition: (p: DockPosition) => void;
  setDockSize: (n: number) => void;
  setDockAutoHide: (b: boolean) => void;
  setMotion: (b: boolean) => void;
  setDensity: (d: Density) => void;
  setAmbient: (a: Partial<SettingsState["ambient"]>) => void;
  setAccent: (a: { start: string; end: string }) => void;
  setReducedMotion: (b: boolean) => void;
  reset: () => void;
}

const DEFAULT_SETTINGS = {
  dock: { position: "bottom" as DockPosition, size: 44, autoHide: false },
  motion: true,
  density: "comfortable" as Density,
  ambient: { intensity: "lively" as AmbientIntensity, cursorVignette: true },
  accent: { start: "#6C5CE7", end: "#45B7FF" },
  reducedMotion: false,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      setDockPosition: (position) => set((s) => ({ dock: { ...s.dock, position } })),
      setDockSize: (size) => set((s) => ({ dock: { ...s.dock, size } })),
      setDockAutoHide: (autoHide) => set((s) => ({ dock: { ...s.dock, autoHide } })),
      setMotion: (motion) => set({ motion }),
      setDensity: (density) => set({ density }),
      setAmbient: (a) => set((s) => ({ ambient: { ...s.ambient, ...a } })),
      setAccent: (accent) => set({ accent }),
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      reset: () => set(DEFAULT_SETTINGS),
    }),
    {
      name: "aios:settings:v1",
      partialize: (state) => ({
        dock: state.dock,
        motion: state.motion,
        density: state.density,
        ambient: state.ambient,
        accent: state.accent,
        reducedMotion: state.reducedMotion,
      }),
    }
  )
);

"use client";

import { create } from "zustand";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/**
 * Dock Context Registry — her Space (veya açık uygulama) kendi
 * "transform button" payload'unu publish edebilir. Aktif space'in
 * context'i transform button'un içeriğini ve popover'ını belirler.
 */

export interface DockContext {
  spaceId: string;
  label: string;
  icon: LucideIcon;
  renderPopover: () => ReactNode;
}

interface DockContextState {
  contexts: Record<string, DockContext>;
  registerContext: (ctx: DockContext) => void;
  unregisterContext: (spaceId: string) => void;
}

export const useDockContextStore = create<DockContextState>((set) => ({
  contexts: {},

  registerContext: (ctx) =>
    set((s) => ({ contexts: { ...s.contexts, [ctx.spaceId]: ctx } })),

  unregisterContext: (spaceId) =>
    set((s) => {
      const next = { ...s.contexts };
      delete next[spaceId];
      return { contexts: next };
    }),
}));

"use client";

import { create } from "zustand";
import type { AgentStatus, ConnectionState } from "@/lib/agent/types";
import type { SpaceId } from "@/lib/spaces";

interface SystemState {
  connection: { state: ConnectionState; lastHeartbeat: number | null };
  agent: { status: AgentStatus; activeSpace: SpaceId | null };
  bootedAt: number;
  setConnection: (state: ConnectionState) => void;
  setAgent: (a: Partial<SystemState["agent"]>) => void;
  noteHeartbeat: () => void;
}

export const useSystemStore = create<SystemState>((set) => ({
  connection: { state: "offline", lastHeartbeat: null },
  agent: { status: "idle", activeSpace: null },
  bootedAt: Date.now(),

  setConnection: (state) =>
    set((s) => ({ connection: { ...s.connection, state } })),

  setAgent: (a) =>
    set((s) => ({ agent: { ...s.agent, ...a } })),

  noteHeartbeat: () =>
    set((s) => ({ connection: { ...s.connection, lastHeartbeat: Date.now() } })),
}));

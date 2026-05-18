"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

// Module-level WS sender — wired from client.ts at runtime
let _wsSender: ((msg: object) => void) | null = null;
export function setGenesisSender(fn: ((msg: object) => void) | null): void {
  _wsSender = fn;
}

export type NodeStatus = "pending" | "discussing" | "expanding" | "planned";
export type NodePriority = "p1" | "p2" | "p3" | "none";

export interface NodeData {
  id: string;
  parentId: string | null;
  planId: string;
  title: string;
  body?: string;
  status: NodeStatus;
  priority: NodePriority;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export interface QATurn {
  id: string;
  ts: number;
  sender: "user" | "ai" | "system";
  text: string;
}

export interface OrphanItem {
  id: string;
  text: string;
  reason?: string;
  createdAt: number;
}

export interface AgentSlot {
  id: string;
  tier: 1 | 2 | 3;
  status: "idle" | "busy";
  assignedNodeId?: string;
}

export interface PlanMeta {
  id: string;
  title: string;
  rootNodeId: string;
  createdAt: number;
}

export interface GenesisEvent {
  type: "genesis_event";
  kind: "plan" | "node" | "qa" | "orphan" | "dream" | "agent";
  planId: string;
  payload: unknown;
}

// Payload shape helpers (loose — runtime is the source of truth)
interface PlanPayloadWithAction {
  action: "created" | "updated" | "deleted";
  plan: PlanMeta;
}
interface NodePayloadWithAction {
  action: "created" | "updated" | "deleted";
  node: NodeData;
}
interface QAPayload {
  nodeId: string;
  turn: QATurn;
}
interface OrphanPayload {
  action: "added" | "removed" | "synthesized";
  item?: OrphanItem;
}

interface GenesisState {
  plans: Record<string, PlanMeta>;
  activePlanId: string | null;
  nodes: Record<string, NodeData>;
  childrenIdx: Record<string, string[]>;
  chatByNode: Record<string, QATurn[]>;
  orphans: OrphanItem[];
  agents: AgentSlot[];
  activeNodeId: string | null;

  setActivePlan(planId: string): void;
  setActiveNode(nodeId: string): void;
  applyGenesisEvent(ev: GenesisEvent): void;
  requestExpand(nodeId: string): void;
  requestCreatePlan(title: string): void;
}

function pushUnique(arr: string[] | undefined, id: string): string[] {
  if (!arr) return [id];
  return arr.includes(id) ? arr : [...arr, id];
}

function isNodeData(v: unknown): v is NodeData {
  return (
    typeof v === "object" &&
    v !== null &&
    typeof (v as NodeData).id === "string" &&
    typeof (v as NodeData).planId === "string"
  );
}

function isNodeActionPayload(v: unknown): v is NodePayloadWithAction {
  return (
    typeof v === "object" &&
    v !== null &&
    "action" in (v as Record<string, unknown>) &&
    "node" in (v as Record<string, unknown>) &&
    isNodeData((v as NodePayloadWithAction).node)
  );
}

function isQAPayload(v: unknown): v is QAPayload {
  return (
    typeof v === "object" &&
    v !== null &&
    typeof (v as QAPayload).nodeId === "string" &&
    typeof (v as QAPayload).turn === "object"
  );
}

function isOrphanPayload(v: unknown): v is OrphanPayload {
  return (
    typeof v === "object" &&
    v !== null &&
    "action" in (v as Record<string, unknown>)
  );
}

function isPlanActionPayload(v: unknown): v is PlanPayloadWithAction {
  if (typeof v !== "object" || v === null) return false;
  const obj = v as Record<string, unknown>;
  return (
    "action" in obj &&
    "plan" in obj &&
    typeof obj.plan === "object" &&
    obj.plan !== null &&
    typeof (obj.plan as PlanMeta).id === "string"
  );
}

function isAgentSlot(v: unknown): v is AgentSlot {
  return (
    typeof v === "object" &&
    v !== null &&
    typeof (v as AgentSlot).id === "string" &&
    typeof (v as AgentSlot).tier === "number"
  );
}

export const useGenesisStore = create<GenesisState>()(
  persist(
    (set, get) => ({
      plans: {},
      activePlanId: null,
      nodes: {},
      childrenIdx: {},
      chatByNode: {},
      orphans: [],
      agents: [],
      activeNodeId: null,

      setActivePlan: (planId) => set({ activePlanId: planId }),
      setActiveNode: (nodeId) => set({ activeNodeId: nodeId }),

      applyGenesisEvent: (ev) => {
        switch (ev.kind) {
          case "plan": {
            if (!isPlanActionPayload(ev.payload)) return;
            const { action, plan } = ev.payload;
            set((s) => {
              if (action === "deleted") {
                const nextPlans = { ...s.plans };
                delete nextPlans[plan.id];
                return {
                  plans: nextPlans,
                  activePlanId: s.activePlanId === plan.id ? null : s.activePlanId,
                };
              }
              return {
                plans: { ...s.plans, [plan.id]: plan },
                // Auto-activate first plan, or freshly created plan if nothing active
                activePlanId: s.activePlanId ?? plan.id,
              };
            });
            return;
          }

          case "node": {
            const node: NodeData | null = isNodeActionPayload(ev.payload)
              ? ev.payload.node
              : isNodeData(ev.payload)
                ? ev.payload
                : null;
            const action = isNodeActionPayload(ev.payload) ? ev.payload.action : "created";
            if (!node) return;

            set((s) => {
              if (action === "deleted") {
                const nextNodes = { ...s.nodes };
                delete nextNodes[node.id];
                const parentKey = node.parentId ?? node.planId;
                const nextIdx = { ...s.childrenIdx };
                if (nextIdx[parentKey]) {
                  nextIdx[parentKey] = nextIdx[parentKey].filter((id) => id !== node.id);
                }
                return { nodes: nextNodes, childrenIdx: nextIdx };
              }

              const parentKey = node.parentId ?? node.planId;
              const isRoot = node.parentId === null;
              return {
                nodes: { ...s.nodes, [node.id]: node },
                childrenIdx: {
                  ...s.childrenIdx,
                  [parentKey]: pushUnique(s.childrenIdx[parentKey], node.id),
                },
                // Auto-select root node when it arrives if nothing is selected
                activeNodeId: s.activeNodeId ?? (isRoot ? node.id : null),
              };
            });
            return;
          }

          case "qa": {
            if (!isQAPayload(ev.payload)) return;
            const { nodeId, turn } = ev.payload;
            set((s) => ({
              chatByNode: {
                ...s.chatByNode,
                [nodeId]: [...(s.chatByNode[nodeId] ?? []), turn],
              },
            }));
            return;
          }

          case "orphan": {
            if (!isOrphanPayload(ev.payload)) return;
            const { action, item } = ev.payload;
            set((s) => {
              if (action === "added" && item) {
                return { orphans: [...s.orphans, item] };
              }
              if ((action === "removed" || action === "synthesized") && item) {
                return { orphans: s.orphans.filter((o) => o.id !== item.id) };
              }
              return {};
            });
            return;
          }

          case "agent": {
            if (!isAgentSlot(ev.payload)) return;
            const slot = ev.payload;
            set((s) => {
              const existing = s.agents.findIndex((a) => a.id === slot.id);
              if (existing >= 0) {
                const next = [...s.agents];
                next[existing] = slot;
                return { agents: next };
              }
              return { agents: [...s.agents, slot] };
            });
            return;
          }

          case "dream": {
            console.log("[Genesis] dream event (no-op in Faz 0):", ev.payload);
            return;
          }
        }
      },

      requestExpand: (nodeId) => {
        const state = get();
        const planId = state.activePlanId;
        if (!planId) {
          console.warn("[Genesis] no active plan, cannot expand");
          return;
        }
        if (!state.nodes[nodeId]) {
          console.warn("[Genesis] node not found:", nodeId);
          return;
        }
        if (_wsSender) {
          _wsSender({
            type: "command",
            action: "genesis_expand",
            data: { plan_id: planId, node_id: nodeId },
          });
        } else {
          console.warn("[Genesis] sender not wired, dropping expand:", nodeId);
        }
      },

      requestCreatePlan: (title) => {
        if (_wsSender) {
          _wsSender({
            type: "command",
            action: "genesis_create_plan",
            prompt: title,
          });
        } else {
          console.warn("[Genesis] sender not wired, dropping create_plan");
        }
        void get();
      },
    }),
    {
      name: "aios:genesis:v1",
      partialize: (state) => ({
        plans: state.plans,
        activePlanId: state.activePlanId,
        nodes: state.nodes,
        childrenIdx: state.childrenIdx,
        chatByNode: state.chatByNode,
        orphans: state.orphans,
        activeNodeId: state.activeNodeId,
        // agents intentionally NOT persisted — runtime-only state
      }),
    }
  )
);

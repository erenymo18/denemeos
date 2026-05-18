export type AgentStatus = "idle" | "thinking" | "streaming" | "error";
export type ConnectionState = "offline" | "connecting" | "connected" | "degraded";

export interface HeartbeatMessage {
  type: "heartbeat";
  t: number;
}

export interface AgentStatusMessage {
  type: "agent_status";
  status: AgentStatus;
  spaceId?: string;
}

export interface NotificationMessage {
  type: "notification";
  spaceId: string;
  kind: "info" | "success" | "warn" | "error";
  title: string;
  body?: string;
}

export interface SpaceEventMessage {
  type: "space_event";
  spaceId: string;
  payload: unknown;
}

export interface GenesisEventMessage {
  type: "genesis_event";
  kind: "plan" | "node" | "qa" | "orphan" | "dream" | "agent";
  planId: string;
  payload: unknown;
}

export type WSMessage = HeartbeatMessage | AgentStatusMessage | NotificationMessage | SpaceEventMessage | GenesisEventMessage;

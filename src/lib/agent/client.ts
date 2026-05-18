/**
 * AIOS WebSocket Client
 * Connects to the backend and handles real-time messaging.
 */
"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { useSystemStore } from "@/store/system-store";
import type { WSMessage, AgentStatus } from "./types";

const HEARTBEAT_TIMEOUT = 7000; // 7 seconds - 2s grace over 5s interval
const MAX_RETRIES = 3;
const RETRY_DELAY = 2000; // ms

interface UseAgentClientOptions {
  /** Called when agent status changes */
  onAgentStatus?: (status: AgentStatus, spaceId?: string) => void;
  /** Called when a notification is received */
  onNotification?: (notification: WSMessage & { type: "notification" }) => void;
  /** Called when a space event is received */
  onSpaceEvent?: (event: WSMessage & { type: "space_event" }) => void;
  /** Called on any message (for debugging) */
  onMessage?: (msg: WSMessage) => void;
}

/**
 * Hook to manage the WebSocket connection to the AIOS backend.
 * 
 * Connects to NEXT_PUBLIC_AIOS_API if set, otherwise stays offline.
 * Handles heartbeat monitoring, reconnection, and message routing.
 */
export function useAgentClient(options: UseAgentClientOptions = {}) {
  const { onAgentStatus, onNotification, onSpaceEvent, onMessage } = options;
  
  const wsRef = useRef<WebSocket | null>(null);
  const retryCountRef = useRef(0);
  const heartbeatTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isManualCloseRef = useRef(false);
  const connectRef = useRef<(() => void) | null>(null);
  const checkHeartbeatRef = useRef<(() => void) | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const { setConnection, setAgent, noteHeartbeat } = useSystemStore();

  // ---- Message Handler ----

  const handleMessage = useCallback((msg: WSMessage) => {
    onMessage?.(msg);

    switch (msg.type) {
      case "heartbeat":
        noteHeartbeat();
        // Reset reconnection state on successful heartbeat
        retryCountRef.current = 0;
        break;

      case "agent_status":
        setAgent({ status: msg.status, activeSpace: (msg.spaceId as import("@/lib/spaces").SpaceId) ?? null });
        onAgentStatus?.(msg.status, msg.spaceId);
        break;

      case "notification":
        onNotification?.(msg as WSMessage & { type: "notification" });
        break;

      case "space_event":
        onSpaceEvent?.(msg as WSMessage & { type: "space_event" });
        break;

      case "genesis_event":
        import("@/store/genesis-store").then(({ useGenesisStore }) => {
          useGenesisStore.getState().applyGenesisEvent(msg);
        });
        break;

      default:
        console.warn("[WS Client] Unknown message type:", (msg as { type: string }).type);
    }
  }, [noteHeartbeat, setAgent, onAgentStatus, onNotification, onSpaceEvent, onMessage]);

  // ---- Connection ----

  const connect = useCallback(() => {
    const apiUrl = process.env.NEXT_PUBLIC_AIOS_API;

    // No API URL configured - stay offline
    if (!apiUrl) {
      console.log("[WS Client] No NEXT_PUBLIC_AIOS_API configured, staying offline");
      setConnection("offline");
      return;
    }

    // Already connected
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    setConnection("connecting");
    console.log("[WS Client] Connecting to", apiUrl);

    try {
      const ws = new WebSocket(apiUrl);

      ws.onopen = () => {
        console.log("[WS Client] Connected");
        setConnection("connected");
        setIsConnected(true);
        retryCountRef.current = 0;
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data) as WSMessage;
          handleMessage(msg);
        } catch (e) {
          console.error("[WS Client] Failed to parse message:", e);
        }
      };

      ws.onclose = () => {
        console.log("[WS Client] Connection closed");
        wsRef.current = null;
        setIsConnected(false);

        if (!isManualCloseRef.current) {
          // Attempt reconnection
          if (retryCountRef.current < MAX_RETRIES) {
            setConnection("degraded");
            retryCountRef.current++;
            console.log(`[WS Client] Reconnecting in ${RETRY_DELAY}ms (attempt ${retryCountRef.current}/${MAX_RETRIES})`);
            setTimeout(() => connectRef.current?.(), RETRY_DELAY);
          } else {
            console.log("[WS Client] Max retries reached, going offline");
            setConnection("offline");
          }
        }
      };

      ws.onerror = () => {
        // Backend offline — expected when NEXT_PUBLIC_AIOS_API is set but server not running
        console.warn("[WS Client] WebSocket error (backend offline?)");
      };

      wsRef.current = ws;
    } catch (e) {
      console.error("[WS Client] Failed to create WebSocket:", e);
      setConnection("offline");
    }
  }, [setConnection, handleMessage]);

  const disconnect = useCallback(() => {
    isManualCloseRef.current = true;
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setConnection("offline");
    isManualCloseRef.current = false;
  }, [setConnection]);

  // ---- Heartbeat Monitor ----

  const checkHeartbeat = useCallback(() => {
    const { lastHeartbeat } = useSystemStore.getState().connection;
    
    if (lastHeartbeat) {
      const elapsed = Date.now() - lastHeartbeat;
      if (elapsed > HEARTBEAT_TIMEOUT) {
        console.log("[WS Client] Heartbeat timeout, connection degraded");
        setConnection("degraded");
        
        // Reset heartbeat to trigger reconnect logic
        useSystemStore.setState((s) => ({
          connection: { ...s.connection, lastHeartbeat: null }
        }));
      }
    }

    heartbeatTimerRef.current = setTimeout(() => checkHeartbeatRef.current?.(), HEARTBEAT_TIMEOUT);
  }, [setConnection]);

  // ---- Keep refs current ----
  useEffect(() => { connectRef.current = connect; }, [connect]);
  useEffect(() => { checkHeartbeatRef.current = checkHeartbeat; }, [checkHeartbeat]);

  // ---- Wire Genesis sender to WS ----
  useEffect(() => {
    import("@/store/genesis-store").then(({ setGenesisSender }) => {
      setGenesisSender((msg) => {
        const ws = wsRef.current;
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify(msg));
        } else {
          console.warn("[WS Client] Cannot send genesis cmd — WS not open");
        }
      });
    });
    return () => {
      import("@/store/genesis-store").then(({ setGenesisSender }) => {
        setGenesisSender(null);
      });
    };
  }, []);

  // ---- Cleanup ----

  useEffect(() => {
    connect();

    // Start heartbeat monitor
    heartbeatTimerRef.current = setTimeout(() => checkHeartbeatRef.current?.(), HEARTBEAT_TIMEOUT);

    return () => {
      if (heartbeatTimerRef.current) {
        clearTimeout(heartbeatTimerRef.current);
      }
      disconnect();
    };
  }, [connect, disconnect, checkHeartbeat]);

  // ---- Send Commands ----

  const sendCommand = useCallback((action: "run_agent" | "cancel", spaceId?: string, prompt?: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: "command",
        action,
        spaceId,
        prompt,
      }));
    } else {
      console.warn("[WS Client] Cannot send command - not connected");
    }
  }, []);

  const runAgent = useCallback((spaceId: string, prompt: string) => {
    sendCommand("run_agent", spaceId, prompt);
  }, [sendCommand]);

  const cancelAgent = useCallback(() => {
    sendCommand("cancel");
  }, [sendCommand]);

  const ping = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "ping" }));
    }
  }, []);

  return {
    isConnected,
    runAgent,
    cancelAgent,
    ping,
    connect,
    disconnect,
  };
}

/**
 * Standalone WebSocket client for non-React usage.
 */
export class AgentWSClient {
  private ws: WebSocket | null = null;
  private apiUrl: string | null = null;
  private onMessage?: (msg: WSMessage) => void;

  connect(apiUrl: string, handlers: {
    onMessage?: (msg: WSMessage) => void;
    onOpen?: () => void;
    onClose?: () => void;
    onError?: (e: Event) => void;
  } = {}) {
    this.apiUrl = apiUrl;
    this.onMessage = handlers.onMessage;

    this.ws = new WebSocket(apiUrl);

    this.ws.onopen = handlers.onOpen ?? null;
    this.ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data) as WSMessage;
        this.onMessage?.(msg);
      } catch (e) {
        console.error("[WS] Parse error:", e);
      }
    };
    this.ws.onclose = handlers.onClose ?? null;
    this.ws.onerror = handlers.onError ?? null;

    return this;
  }

  send(data: object) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  runAgent(spaceId: string, prompt: string) {
    this.send({ type: "command", action: "run_agent", spaceId, prompt });
  }

  cancelAgent() {
    this.send({ type: "command", action: "cancel" });
  }

  close() {
    this.ws?.close();
    this.ws = null;
  }
}
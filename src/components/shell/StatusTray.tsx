"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useSystemStore } from "@/store/system-store";
import { ChevronUp } from "lucide-react";

interface StatusTrayProps {
  onOpenQuickSettings: () => void;
}

export function StatusTray({ onOpenQuickSettings }: StatusTrayProps) {
  const connectionState = useSystemStore((s) => s.connection.state);
  const agentStatus = useSystemStore((s) => s.agent.status);
  const [time, setTime] = useState("");
  const [pos, setPos] = useState({ x: -1, y: 10 });
  const dragging = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const selfRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPos({ x: window.innerWidth - 200, y: 10 });
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as Element).closest("button")) return;
    dragging.current = true;
    lastMouse.current = { x: e.clientX, y: e.clientY };
    e.preventDefault();
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragging.current) return;
      const dx = e.clientX - lastMouse.current.x;
      const dy = e.clientY - lastMouse.current.y;
      lastMouse.current = { x: e.clientX, y: e.clientY };
      setPos((p) => ({ x: p.x + dx, y: p.y + dy }));
    };
    const onUp = () => { dragging.current = false; };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
  }, []);

  useEffect(() => {
    function tick() {
      const now = new Date();
      setTime(now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    }
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);

  const agentColor = agentStatus === "idle" ? "var(--text-tertiary)"
    : agentStatus === "thinking" ? "var(--status-warning)"
    : agentStatus === "streaming" ? "var(--status-info)"
    : "var(--status-error)";

  const connColor = connectionState === "offline" ? "var(--text-tertiary)"
    : connectionState === "connecting" ? "var(--status-warning)"
    : connectionState === "connected" ? "var(--status-success)"
    : "var(--status-warning)";

  if (pos.x < 0) return null;

  return (
    <div
      ref={selfRef}
      aria-label="System status tray"
      onMouseDown={onMouseDown}
      style={{
        position: "fixed",
        top: pos.y,
        left: pos.x,
        zIndex: 950,
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "5px 10px",
        background: "var(--dock-bg)",
        backdropFilter: "blur(var(--glass-blur))",
        border: "1px solid var(--dock-border)",
        borderRadius: "var(--radius-full)",
        userSelect: "none",
        cursor: "grab",
      }}
    >
      {/* AI status dot */}
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <span
          aria-label={`AI: ${agentStatus}`}
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: agentColor,
            boxShadow: agentStatus !== "idle" ? `0 0 6px ${agentColor}` : "none",
            animation: agentStatus === "thinking" ? "breathe 1.5s ease-in-out infinite" : "none",
          }}
        />
        <span style={{ fontSize: 9, fontFamily: "var(--font-mono)", color: "var(--text-tertiary)", letterSpacing: "0.05em" }}>
          AI
        </span>
      </div>

      {/* Connection dot */}
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <span
          aria-label={`Connection: ${connectionState}`}
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: connColor,
            boxShadow: connectionState === "connected" ? `0 0 6px ${connColor}` : "none",
          }}
        />
        <span style={{ fontSize: 9, fontFamily: "var(--font-mono)", color: "var(--text-tertiary)", letterSpacing: "0.05em" }}>
          NET
        </span>
      </div>

      {/* Clock */}
      <span
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          color: "var(--text-secondary)",
          letterSpacing: "0.05em",
          minWidth: 60,
          textAlign: "center",
        }}
      >
        {time}
      </span>

      {/* Quick settings toggle */}
      <button
        type="button"
        onClick={onOpenQuickSettings}
        aria-label="Open quick settings"
        style={{
          background: "transparent",
          border: "none",
          cursor: "pointer",
          color: "var(--text-tertiary)",
          display: "grid",
          placeItems: "center",
          width: 20,
          height: 20,
          borderRadius: 4,
          transition: "color 0.15s",
        }}
      >
        <ChevronUp size={12} />
      </button>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";

export function ClockWidget() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!now) return null;

  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  const date = now.toLocaleDateString("tr-TR", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        padding: "16px 20px",
        fontFamily: "var(--font-mono)",
      }}
    >
      <div
        style={{
          fontSize: 32,
          fontWeight: 700,
          color: "var(--text-primary)",
          letterSpacing: "0.04em",
          lineHeight: 1,
          textShadow: "0 0 18px rgba(69,183,255,0.35)",
        }}
      >
        {hh}:{mm}
        <span style={{ fontSize: 16, opacity: 0.45, marginLeft: 4 }}>{ss}</span>
      </div>
      <div
        style={{
          fontSize: 10,
          fontWeight: 600,
          color: "var(--text-tertiary)",
          letterSpacing: "0.15em",
          textTransform: "uppercase",
        }}
      >
        {date}
      </div>
    </div>
  );
}

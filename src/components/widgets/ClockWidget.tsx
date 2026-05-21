"use client";

import { useEffect, useState } from "react";

export function ClockWidget() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setNow(new Date());
    }, 0);
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => {
      clearTimeout(timer);
      clearInterval(id);
    };
  }, []);

  if (!now) return null;

  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  const date = now.toLocaleDateString("tr-TR", {
    weekday: "long",
    day: "numeric",
    month: "long",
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
        gap: 4,
        padding: "12px",
        fontFamily: "var(--font-mono)",
      }}
    >
      <div
        style={{
          fontSize: 42,
          fontWeight: 700,
          color: "var(--text-primary)",
          letterSpacing: "-0.02em",
          lineHeight: 1,
          textShadow: "0 0 25px rgba(255, 114, 6, 0.2)",
          display: "flex",
          alignItems: "baseline",
        }}
      >
        {hh}:{mm}
        <span style={{ fontSize: 18, color: "var(--accent-orange)", opacity: 0.8, marginLeft: 6 }}>{ss}</span>
      </div>
      <div
        style={{
          fontSize: "9px",
          fontWeight: 600,
          color: "var(--text-tertiary)",
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          marginTop: 4,
          background: "rgba(255, 114, 6, 0.05)",
          padding: "2px 10px",
          borderRadius: "99px",
          border: "1px solid rgba(255, 114, 6, 0.1)",
        }}
      >
        {date}
      </div>
    </div>
  );
}

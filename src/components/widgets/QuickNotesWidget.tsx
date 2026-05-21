"use client";

import { useState } from "react";
import { Edit3 } from "lucide-react";

export function QuickNotesWidget() {
  const [note, setNote] = useState("AI OS meeting at 14:00.\nReview DU-7 analytics.\nCheckout Next.js routing.");

  return (
    <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%" }}>
      <div style={{ 
        display: 'flex', alignItems: 'center', gap: '8px', 
        padding: '8px 12px', background: 'rgba(255,255,255,0.02)', 
        borderBottom: '1px solid var(--border-subtle)' 
      }}>
        <Edit3 size={12} color="var(--glow-notes)" />
        <span style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>Quick Note</span>
      </div>
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        style={{
          flex: 1,
          background: 'transparent',
          border: 'none',
          color: 'var(--text-primary)',
          fontFamily: 'var(--font-sans)',
          fontSize: '13px',
          padding: '12px',
          resize: 'none',
          outline: 'none',
          lineHeight: 1.5
        }}
        placeholder="Type something..."
      />
    </div>
  );
}
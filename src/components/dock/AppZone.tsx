"use client";

import { Plus } from "lucide-react";

/**
 * AppZone — kullanıcının ürettiği uygulamaların gideceği bölge.
 * Şimdilik sadece "+" iskeleti var, fonksiyonu sonraki iterasyon.
 */
export function AppZone() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
      <button
        type="button"
        aria-label="Uygulama ekle (yakında)"
        title="Uygulama ekle (yakında)"
        disabled
        style={{
          width: 36,
          height: 36,
          display: "grid",
          placeItems: "center",
          background: "transparent",
          border: "1px dashed rgba(255,255,255,0.12)",
          borderRadius: "var(--radius-md)",
          cursor: "not-allowed",
          color: "var(--text-tertiary)",
          opacity: 0.5,
        }}
      >
        <Plus size={16} strokeWidth={1.5} />
      </button>
    </div>
  );
}

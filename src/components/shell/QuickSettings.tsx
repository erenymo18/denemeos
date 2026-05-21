"use client";

import { motion } from "framer-motion";
import { useSettingsStore, type DockPosition, type Density, type AmbientIntensity } from "@/store/settings-store";

interface QuickSettingsProps {
  open: boolean;
  onClose: () => void;
}

export function QuickSettings({ open, onClose }: QuickSettingsProps) {
  const settings = useSettingsStore();

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 960,
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "fixed",
          top: 46,
          right: 14,
          width: 260,
          background: "var(--bg-surface)",
          border: "1px solid var(--border-default)",
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-xl)",
          padding: 14,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <SectionLabel>Dock Position</SectionLabel>
        <ButtonGroup
          options={[
            { value: "bottom", label: "↓" },
            { value: "left", label: "←" },
            { value: "right", label: "→" },
            { value: "top", label: "↑" },
          ]}
          active={settings.dock.position}
          onChange={(v) => settings.setDockPosition(v as DockPosition)}
        />

        <SectionLabel>Theme</SectionLabel>
        <ButtonGroup
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
          active={settings.theme ?? "dark"}
          onChange={(v) => settings.setTheme(v as "light" | "dark")}
        />

        <SectionLabel>Density</SectionLabel>
        <ButtonGroup
          options={[
            { value: "compact", label: "Compact" },
            { value: "comfortable", label: "Comfort" },
            { value: "spacious", label: "Spacious" },
          ]}
          active={settings.density}
          onChange={(v) => settings.setDensity(v as Density)}
        />

        <SectionLabel>Ambient</SectionLabel>
        <ButtonGroup
          options={[
            { value: "off", label: "Off" },
            { value: "subtle", label: "Subtle" },
            { value: "lively", label: "Lively" },
          ]}
          active={settings.ambient.intensity}
          onChange={(v) => settings.setAmbient({ intensity: v as AmbientIntensity })}
        />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: "var(--text-xs)", color: "var(--text-secondary)" }}>Motion</span>
          <ToggleSwitch checked={settings.motion} onChange={settings.setMotion} />
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: "var(--text-xs)", color: "var(--text-secondary)" }}>Cursor Glow</span>
          <ToggleSwitch
            checked={settings.ambient.cursorVignette}
            onChange={(v) => settings.setAmbient({ cursorVignette: v })}
          />
        </div>
      </motion.div>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span style={{ fontSize: 10, fontFamily: "var(--font-mono)", color: "var(--text-tertiary)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
      {children}
    </span>
  );
}

function ButtonGroup({ options, active, onChange }: { options: { value: string; label: string }[]; active: string; onChange: (v: string) => void }) {
  return (
    <div style={{ display: "flex", gap: 4 }}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          style={{
            flex: 1,
            padding: "5px 0",
            fontSize: 11,
            fontFamily: "var(--font-mono)",
            background: active === opt.value ? "rgba(255,255,255,0.08)" : "transparent",
            border: `1px solid ${active === opt.value ? "var(--border-active)" : "var(--border-subtle)"}`,
            borderRadius: "var(--radius-sm)",
            color: active === opt.value ? "var(--text-primary)" : "var(--text-tertiary)",
            cursor: "pointer",
            transition: "all 0.15s ease",
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function ToggleSwitch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      style={{
        width: 32,
        height: 18,
        borderRadius: 9,
        background: checked ? "var(--accent-end)" : "var(--border-default)",
        border: "none",
        cursor: "pointer",
        position: "relative",
        transition: "background 0.2s ease",
      }}
    >
      <span
        style={{
          position: "absolute",
          top: 2,
          left: checked ? 16 : 2,
          width: 14,
          height: 14,
          borderRadius: "50%",
          background: "var(--text-primary)",
          transition: "left 0.2s ease",
        }}
      />
    </button>
  );
}

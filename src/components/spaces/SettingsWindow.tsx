"use client";

import { useState } from "react";
import { useSettingsStore, type DockPosition, type Density, type AmbientIntensity } from "@/store/settings-store";
import { useSystemStore } from "@/store/system-store";

type SettingsTab = "general" | "dock" | "appearance" | "keyboard" | "backend" | "about";

const TABS: { id: SettingsTab; label: string }[] = [
  { id: "general", label: "General" },
  { id: "dock", label: "Dock" },
  { id: "appearance", label: "Appearance" },
  { id: "keyboard", label: "Keyboard" },
  { id: "backend", label: "Backend" },
  { id: "about", label: "About" },
];

export function SettingsWindow() {
  const [tab, setTab] = useState<SettingsTab>("general");

  return (
    <div style={{ display: "flex", height: "100%", background: "var(--bg-base)" }}>
      {/* Sidebar */}
      <nav
        style={{
          width: 160,
          borderRight: "1px solid var(--border-subtle)",
          padding: "12px 8px",
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            style={{
              padding: "7px 10px",
              fontSize: "var(--text-sm)",
              color: tab === t.id ? "var(--text-primary)" : "var(--text-secondary)",
              background: tab === t.id ? "rgba(255,255,255,0.05)" : "transparent",
              border: "none",
              borderRadius: "var(--radius-sm)",
              cursor: "pointer",
              textAlign: "left",
              transition: "all 0.15s",
            }}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {/* Content */}
      <div style={{ flex: 1, padding: 20, overflow: "auto" }}>
        {tab === "general" && <GeneralTab />}
        {tab === "dock" && <DockTab />}
        {tab === "appearance" && <AppearanceTab />}
        {tab === "keyboard" && <KeyboardTab />}
        {tab === "backend" && <BackendTab />}
        {tab === "about" && <AboutTab />}
      </div>
    </div>
  );
}

function GeneralTab() {
  const { motion, setMotion, density, setDensity, reducedMotion, setReducedMotion } = useSettingsStore();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <h3 style={{ fontSize: "var(--text-md)", color: "var(--text-primary)", margin: 0 }}>General</h3>

      <SettingRow label="Enable animations">
        <Toggle checked={motion} onChange={setMotion} />
      </SettingRow>

      <SettingRow label="Reduced motion (OS override)">
        <Toggle checked={reducedMotion} onChange={setReducedMotion} />
      </SettingRow>

      <SettingRow label="UI Density">
        <SegmentedControl
          options={["compact", "comfortable", "spacious"]}
          value={density}
          onChange={(v) => setDensity(v as Density)}
        />
      </SettingRow>
    </div>
  );
}

function DockTab() {
  const { dock, setDockPosition, setDockSize, setDockAutoHide } = useSettingsStore();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <h3 style={{ fontSize: "var(--text-md)", color: "var(--text-primary)", margin: 0 }}>Dock</h3>

      <SettingRow label="Position">
        <SegmentedControl
          options={["bottom", "left", "right", "top"]}
          value={dock.position}
          onChange={(v) => setDockPosition(v as DockPosition)}
        />
      </SettingRow>

      <SettingRow label={`Icon size (${dock.size}px)`}>
        <input
          type="range"
          min={32}
          max={64}
          value={dock.size}
          onChange={(e) => setDockSize(Number(e.target.value))}
          style={{ width: 140, accentColor: "var(--accent-end)" }}
        />
      </SettingRow>

      <SettingRow label="Auto-hide">
        <Toggle checked={dock.autoHide} onChange={setDockAutoHide} />
      </SettingRow>
    </div>
  );
}

function AppearanceTab() {
  const { ambient, setAmbient, accent, setAccent, reset } = useSettingsStore();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <h3 style={{ fontSize: "var(--text-md)", color: "var(--text-primary)", margin: 0 }}>Appearance</h3>

      <SettingRow label="Ambient intensity">
        <SegmentedControl
          options={["off", "subtle", "lively"]}
          value={ambient.intensity}
          onChange={(v) => setAmbient({ intensity: v as AmbientIntensity })}
        />
      </SettingRow>

      <SettingRow label="Cursor vignette">
        <Toggle checked={ambient.cursorVignette} onChange={(v) => setAmbient({ cursorVignette: v })} />
      </SettingRow>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span style={{ fontSize: "var(--text-xs)", color: "var(--text-secondary)" }}>Accent Gradient</span>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "var(--text-xs)", color: "var(--text-tertiary)" }}>
            Start
            <input
              type="color"
              value={accent.start}
              onChange={(e) => setAccent({ ...accent, start: e.target.value })}
              style={{ width: 32, height: 24, border: "none", cursor: "pointer", borderRadius: 4 }}
            />
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "var(--text-xs)", color: "var(--text-tertiary)" }}>
            End
            <input
              type="color"
              value={accent.end}
              onChange={(e) => setAccent({ ...accent, end: e.target.value })}
              style={{ width: 32, height: 24, border: "none", cursor: "pointer", borderRadius: 4 }}
            />
          </label>
          <div
            style={{
              flex: 1,
              height: 24,
              borderRadius: "var(--radius-sm)",
              background: `linear-gradient(135deg, ${accent.start}, ${accent.end})`,
            }}
          />
        </div>
        <button
          type="button"
          onClick={reset}
          style={{
            alignSelf: "flex-start",
            padding: "4px 10px",
            fontSize: "var(--text-xs)",
            color: "var(--text-tertiary)",
            background: "transparent",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--radius-sm)",
            cursor: "pointer",
          }}
        >
          Reset to default
        </button>
      </div>
    </div>
  );
}

function KeyboardTab() {
  const shortcuts = [
    ["⌘+Space / ⌘+K", "Launcher"],
    ["⌘+.", "Command bar"],
    ["⌘+,", "Settings"],
    ["⌘+1..6", "Focus Space"],
    ["⌘+Shift+1..6", "New instance"],
    ["⌘+`", "Cycle windows"],
    ["⌘+W", "Close window"],
    ["⌘+M", "Minimize window"],
    ["⌘+Shift+W", "Cycle window mode"],
    ["⌘+Alt+←/→/↑/↓", "Tile snap"],
    ["⌘+Shift+D", "Show desktop"],
    ["Esc", "Close modal"],
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <h3 style={{ fontSize: "var(--text-md)", color: "var(--text-primary)", margin: 0 }}>Keyboard Shortcuts</h3>
      <table style={{ fontSize: "var(--text-xs)", fontFamily: "var(--font-mono)", borderCollapse: "collapse", width: "100%" }}>
        <tbody>
          {shortcuts.map(([key, action]) => (
            <tr key={key} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
              <td style={{ padding: "6px 8px", color: "var(--text-primary)", whiteSpace: "nowrap" }}>{key}</td>
              <td style={{ padding: "6px 8px", color: "var(--text-secondary)" }}>{action}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BackendTab() {
  const connectionState = useSystemStore((s) => s.connection.state);
  const apiUrl = typeof window !== "undefined" ? process.env.NEXT_PUBLIC_AIOS_API ?? "Not configured" : "—";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <h3 style={{ fontSize: "var(--text-md)", color: "var(--text-primary)", margin: 0 }}>Backend</h3>

      <SettingRow label="API URL">
        <span style={{ fontSize: "var(--text-xs)", fontFamily: "var(--font-mono)", color: "var(--text-tertiary)" }}>{apiUrl}</span>
      </SettingRow>

      <SettingRow label="Connection">
        <span style={{
          fontSize: "var(--text-xs)",
          fontFamily: "var(--font-mono)",
          color: connectionState === "connected" ? "var(--status-success)" : connectionState === "offline" ? "var(--text-tertiary)" : "var(--status-warning)",
        }}>
          {connectionState.toUpperCase()}
        </span>
      </SettingRow>
    </div>
  );
}

function AboutTab() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <h3 style={{ fontSize: "var(--text-md)", color: "var(--text-primary)", margin: 0 }}>About</h3>
      <div style={{ fontSize: "var(--text-sm)", color: "var(--text-secondary)", lineHeight: 1.8, fontFamily: "var(--font-mono)" }}>
        <p style={{ margin: 0 }}>AIOS — The Box</p>
        <p style={{ margin: 0 }}>Step 1.5 — Tiled Desktop with Living Dock</p>
        <p style={{ margin: "8px 0 0", fontSize: "var(--text-xs)", color: "var(--text-tertiary)" }}>
          AI Operating System prototype. Frontend shell complete, backend pending.
        </p>
      </div>
    </div>
  );
}

// Shared UI helpers

function SettingRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
      <span style={{ fontSize: "var(--text-sm)", color: "var(--text-secondary)" }}>{label}</span>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      style={{
        width: 34,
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
          left: checked ? 18 : 2,
          width: 14,
          height: 14,
          borderRadius: "50%",
          background: "white",
          transition: "left 0.2s ease",
        }}
      />
    </button>
  );
}

function SegmentedControl({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div style={{ display: "flex", gap: 2, background: "rgba(255,255,255,0.03)", borderRadius: "var(--radius-sm)", padding: 2 }}>
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          style={{
            padding: "4px 10px",
            fontSize: 11,
            background: value === opt ? "rgba(255,255,255,0.08)" : "transparent",
            border: "none",
            borderRadius: "var(--radius-sm)",
            color: value === opt ? "var(--text-primary)" : "var(--text-tertiary)",
            cursor: "pointer",
            transition: "all 0.15s",
            textTransform: "capitalize",
          }}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

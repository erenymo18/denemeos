"use client";

import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { BootSequence } from "./BootSequence";
import { Launcher } from "./CommandPalette";
import { CommandBar } from "./CommandBar";
import { StatusTray } from "./StatusTray";
import { QuickSettings } from "./QuickSettings";
import { Dock } from "@/components/dock/Dock";
import { DesktopSurface } from "@/components/desktop/DesktopSurface";
import { DesktopSpace } from "@/components/spaces/DesktopSpace";
import { WindowLayer } from "@/components/wm/WindowLayer";
import { useWindowStore } from "@/store/window-store";
import { useSettingsStore } from "@/store/settings-store";
import { SPACES } from "@/lib/spaces";
import { useAgentClient } from "@/lib/agent";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function ShellLayout({ children }: { children: React.ReactNode }) {
  const [booting, setBooting] = useState(true);
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [commandBarOpen, setCommandBarOpen] = useState(false);
  const [quickSettingsOpen, setQuickSettingsOpen] = useState(false);

  // Start WebSocket connection to backend (no-op if NEXT_PUBLIC_AIOS_API not set)
  useAgentClient();

  const bringSpaceToFront = useWindowStore((s) => s.bringSpaceToFront);
  const openWindow = useWindowStore((s) => s.open);
  const focusedId = useWindowStore((s) => s.focusedId);
  const windows = useWindowStore((s) => s.windows);
  const closeWindow = useWindowStore((s) => s.close);
  const minimize = useWindowStore((s) => s.minimize);
  const cycleNext = useWindowStore((s) => s.cycleNext);
  const minimizeAll = useWindowStore((s) => s.minimizeAll);
  const setMode = useWindowStore((s) => s.setMode);
  const accent = useSettingsStore((s) => s.accent);
  const theme = useSettingsStore((s) => s.theme ?? "dark");

  // Sync accent to CSS vars
  useEffect(() => {
    document.documentElement.style.setProperty("--accent-start", accent.start);
    document.documentElement.style.setProperty("--accent-end", accent.end);
  }, [accent]);

  // Sync theme to DOM
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Keyboard shortcuts
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const meta = e.metaKey || e.ctrlKey;

      // Esc closes topmost modal
      if (e.key === "Escape") {
        if (commandBarOpen) { setCommandBarOpen(false); e.preventDefault(); return; }
        if (launcherOpen) { setLauncherOpen(false); e.preventDefault(); return; }
        if (quickSettingsOpen) { setQuickSettingsOpen(false); e.preventDefault(); return; }
        return;
      }

      if (!meta) return;

      // Cmd+Space or Cmd+K → Launcher
      if (e.key === " " || e.key.toLowerCase() === "k") {
        e.preventDefault();
        setLauncherOpen((o) => !o);
        setCommandBarOpen(false);
        return;
      }

      // Cmd+. → Command bar
      if (e.key === ".") {
        e.preventDefault();
        setCommandBarOpen((o) => !o);
        setLauncherOpen(false);
        return;
      }

      // Cmd+, → Settings
      if (e.key === ",") {
        e.preventDefault();
        const w = 680, h = 520;
        const x = Math.max(20, Math.round((window.innerWidth - w) / 2));
        const y = Math.max(20, Math.round((window.innerHeight - h) / 2));
        openWindow("desktop", { mode: "window", title: "Settings", size: { w, h }, position: { x, y } });
        return;
      }

      // Cmd+` → cycle windows
      if (e.key === "`") {
        e.preventDefault();
        cycleNext();
        return;
      }

      // Cmd+W → close focused
      if (e.key.toLowerCase() === "w" && !e.shiftKey) {
        e.preventDefault();
        if (focusedId) closeWindow(focusedId);
        return;
      }

      // Cmd+M → minimize focused
      if (e.key.toLowerCase() === "m") {
        e.preventDefault();
        if (focusedId) minimize(focusedId);
        return;
      }

      // Cmd+Shift+D → show desktop (minimize all)
      if (e.key.toLowerCase() === "d" && e.shiftKey) {
        e.preventDefault();
        minimizeAll();
        return;
      }

      // Cmd+Shift+W → cycle window mode
      if (e.key.toLowerCase() === "w" && e.shiftKey) {
        e.preventDefault();
        if (focusedId) {
          const win = windows.find((w) => w.id === focusedId);
          if (win) {
            const modes = ["focused", "window", "tiled-left", "tiled-right"] as const;
            const idx = modes.indexOf(win.mode as typeof modes[number]);
            const next = modes[(idx + 1) % modes.length];
            setMode(focusedId, next);
          }
        }
        return;
      }

      // Cmd+G → focus Genesis
      if (e.key.toLowerCase() === "g" && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        bringSpaceToFront("genesis");
        return;
      }

      // Cmd+1..7 → focus space
      if (/^[1-7]$/.test(e.key) && !e.shiftKey) {
        const space = SPACES.find((s) => s.kbd === e.key);
        if (space) {
          e.preventDefault();
          bringSpaceToFront(space.id);
        }
        return;
      }

      // Cmd+Shift+1..7 → new instance
      if (/^[1-7]$/.test(e.key) && e.shiftKey) {
        const space = SPACES.find((s) => s.kbd === e.key);
        if (space) {
          e.preventDefault();
          openWindow(space.id, { mode: "window" });
        }
        return;
      }

      // Cmd+Alt+arrows → tile snap
      if (e.altKey) {
        if (focusedId) {
          if (e.key === "ArrowLeft") { e.preventDefault(); setMode(focusedId, "tiled-left"); return; }
          if (e.key === "ArrowRight") { e.preventDefault(); setMode(focusedId, "tiled-right"); return; }
          if (e.key === "ArrowUp") { e.preventDefault(); setMode(focusedId, "tiled-tl"); return; }
          if (e.key === "ArrowDown") { e.preventDefault(); setMode(focusedId, "tiled-br"); return; }
        }
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [launcherOpen, commandBarOpen, quickSettingsOpen, focusedId, windows, bringSpaceToFront, openWindow, closeWindow, minimize, cycleNext, minimizeAll, setMode]);

  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden", background: "var(--bg-void)" }}>
      <AnimatePresence>
        {booting && <BootSequence key="boot" onDone={() => setBooting(false)} />}
      </AnimatePresence>

      {!booting && (
        <>
          <DesktopSurface>
            <DesktopSpace />
            <WindowLayer />
          </DesktopSurface>

          <StatusTray onOpenQuickSettings={() => setQuickSettingsOpen((o) => !o)} />
          <Dock />

          <Launcher open={launcherOpen} onClose={() => setLauncherOpen(false)} />
          <CommandBar open={commandBarOpen} onClose={() => setCommandBarOpen(false)} />
          <QuickSettings open={quickSettingsOpen} onClose={() => setQuickSettingsOpen(false)} />
        </>
      )}
    </div>
  );
}

"use client";

import { AnimatePresence } from "framer-motion";
import { useWindowStore, type WindowInstance } from "@/store/window-store";
import { WindowFrame } from "./WindowFrame";
import { SpacePlaceholder } from "@/components/shell/SpacePlaceholder";
import { SettingsWindow } from "@/components/spaces/SettingsWindow";
import { GenesisSpace } from "@/components/spaces/GenesisSpace";
import { WorkspaceSpace } from "@/components/spaces/WorkspaceSpace";
import { DashboardSpace } from "@/components/spaces/DashboardSpace";
import { ConsoleSpace } from "@/components/spaces/ConsoleSpace";
import { NotesSpace } from "@/components/spaces/NotesSpace";
import { DesignSpace } from "@/components/spaces/DesignSpace";
import { SPACE_BY_ID } from "@/lib/spaces";

export function WindowLayer() {
  const windows = useWindowStore((s) => s.windows);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <AnimatePresence>
        {windows.map((win) => (
          <WindowFrame key={win.id} window={win}>
            <WindowContent window={win} />
          </WindowFrame>
        ))}
      </AnimatePresence>
    </div>
  );
}

function WindowContent({ window: win }: { window: WindowInstance }) {
  // Settings is a system window, not a Space
  if (win.title === "Settings") {
    return <SettingsWindow />;
  }

  if (win.spaceId === "genesis") return <GenesisSpace />;
  if (win.spaceId === "workspace") return <WorkspaceSpace />;
  if (win.spaceId === "dashboard") return <DashboardSpace />;
  if (win.spaceId === "console") return <ConsoleSpace />;
  if (win.spaceId === "notes") return <NotesSpace />;
  if (win.spaceId === "design") return <DesignSpace />;

  const space = SPACE_BY_ID[win.spaceId];
  if (!space) return null;

  return <SpacePlaceholder space={space} />;
}

/**
 * Widget tip registry — yeni widget eklemek için bu listeye yeni satır ekle.
 */

import { ClockWidget } from "@/components/widgets/ClockWidget";
import { SystemMonitorWidget } from "@/components/widgets/SystemMonitorWidget";
import { QuickNotesWidget } from "@/components/widgets/QuickNotesWidget";
import type { WidgetType } from "./types";

export const WIDGET_REGISTRY: Record<string, WidgetType> = {
  clock: {
    id: "clock",
    label: "Saat",
    defaultSize: { w: 220, h: 120 },
    Component: ClockWidget,
  },
  system: {
    id: "system",
    label: "Sistem Kaynakları",
    defaultSize: { w: 280, h: 140 },
    Component: SystemMonitorWidget,
  },
  notes: {
    id: "notes",
    label: "Hızlı Not",
    defaultSize: { w: 240, h: 220 },
    Component: QuickNotesWidget,
  }
};

export function getWidgetType(typeId: string): WidgetType | undefined {
  return WIDGET_REGISTRY[typeId];
}

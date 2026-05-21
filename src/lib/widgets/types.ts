/**
 * Widget sistemi — type tanımları.
 * Widget = masaüstüne yerleştirilebilir, sürüklenebilir, persist'li mini panel.
 */

import type { ComponentType } from "react";

export interface WidgetPosition {
  x: number;
  y: number;
}

export interface WidgetSize {
  w: number;
  h: number;
}

export interface WidgetInstance {
  id: string;
  typeId: string;
  position: WidgetPosition;
  size: WidgetSize;
  zIndex: number;
}

export interface WidgetType {
  id: string;
  label: string;
  defaultSize: WidgetSize;
  Component: ComponentType<{ id: string }>;
}

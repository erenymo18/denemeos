import { BrainCircuit, GitFork, Workflow, Palette, LayoutDashboard, Terminal, Monitor, type LucideIcon } from "lucide-react";

export type SpaceId = "desktop" | "notes" | "workspace" | "design" | "dashboard" | "console" | "genesis";

export interface SpaceDef {
  id: SpaceId;
  label: string;
  tagline: string;
  icon: LucideIcon;
  glowVar: string;
  glowRgb: string;
  kbd: string;
}

export const SPACES: readonly SpaceDef[] = [
  { id: "desktop",   label: "Desktop",        tagline: "Personal canvas",     icon: Monitor,          glowVar: "var(--accent-end)",     glowRgb: "69, 183, 255",   kbd: "1" },
  { id: "notes",     label: "Neural Notes",   tagline: "Memory layer",        icon: BrainCircuit,     glowVar: "var(--glow-notes)",     glowRgb: "34, 211, 238",   kbd: "2" },
  { id: "workspace", label: "The Flux",       tagline: "Workspace canvas",    icon: Workflow,         glowVar: "var(--glow-workspace)", glowRgb: "249, 115, 22",   kbd: "3" },
  { id: "design",    label: "Design Studio",  tagline: "Visual atelier",      icon: Palette,          glowVar: "var(--glow-design)",    glowRgb: "236, 72, 153",   kbd: "4" },
  { id: "dashboard", label: "Executive Dash", tagline: "Plans & decisions",   icon: LayoutDashboard,  glowVar: "var(--glow-dash)",      glowRgb: "16, 185, 129",   kbd: "5" },
  { id: "console",   label: "System Console", tagline: "Kernel telemetry",    icon: Terminal,         glowVar: "var(--glow-console)",   glowRgb: "139, 92, 246",   kbd: "6" },
  { id: "genesis",   label: "Genesis",        tagline: "Fractal planning loom", icon: GitFork,        glowVar: "var(--glow-genesis)",   glowRgb: "180, 120, 255",  kbd: "7" },
] as const;

export const SPACE_BY_ID = Object.fromEntries(SPACES.map(s => [s.id, s])) as Record<SpaceId, SpaceDef>;

export const DEFAULT_SPACE: SpaceId = "desktop";

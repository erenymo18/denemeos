---
version: alpha
name: AI-OS Design System
description: >
  Retro-futuristic Terminal × Luxury Obsidian. A dark-first operating system
  shell where every interaction is a visual spectacle. Glassmorphism surfaces,
  electric glow accents, and Framer Motion animations throughout.

colors:
  # Backgrounds — void to elevated
  bgVoid: "#06060B"
  bgBase: "#0A0A12"
  bgSurface: "#111119"
  bgElevated: "#18182A"
  bgOverlay: "#0A0A12"

  # Brand accent gradient
  accentStart: "#6C5CE7"
  accentMid: "#7C6FF7"
  accentEnd: "#45B7FF"

  # Space glow palette
  glowGenesis: "#B478FF"
  glowNotes: "#22D3EE"
  glowWorkspace: "#F97316"
  glowDesign: "#EC4899"
  glowDash: "#10B981"
  glowConsole: "#8B5CF6"

  # Text hierarchy
  textPrimary: "#F1F5F9"
  textSecondary: "#8892A6"
  textTertiary: "#4A5568"

  # Borders
  borderSubtle: "#FFFFFF"
  borderDefault: "#FFFFFF"
  borderActive: "#FFFFFF"

  # Status
  statusSuccess: "#10B981"
  statusWarning: "#F59E0B"
  statusError: "#EF4444"
  statusInfo: "#22D3EE"

  # Genesis node status
  nodeStatusPending: "#F59E0B"
  nodeStatusDiscussing: "#A78BFA"
  nodeStatusExpanding: "#22D3EE"
  nodeStatusPlanned: "#34D399"

typography:
  sans:
    fontFamily: "Inter, system-ui, sans-serif"
    fontWeight: "400"
    lineHeight: "1.5"
  mono:
    fontFamily: "'JetBrains Mono', 'Fira Code', monospace"
    fontWeight: "400"
    lineHeight: "1.5"
    letterSpacing: "0.02em"
  monoLabel:
    fontFamily: "'JetBrains Mono', monospace"
    fontSize: "9px"
    fontWeight: "700"
    letterSpacing: "0.15em"
  nodeTitle:
    fontFamily: "'JetBrains Mono', monospace"
    fontSize: "14px"
    fontWeight: "600"
    letterSpacing: "0.03em"

rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  2xl: "20px"
  full: "9999px"

spacing:
  1: "4px"
  2: "8px"
  3: "12px"
  4: "16px"
  5: "20px"
  6: "24px"
  8: "32px"
  10: "40px"
  12: "48px"
  16: "64px"

components:
  dock:
    backgroundColor: "rgba(11, 11, 18, 0.72)"
    rounded: "{rounded.xl}"
    padding: "6px 12px"
    height: "56px"

  statusTray:
    backgroundColor: "{components.dock.backgroundColor}"
    textColor: "{colors.textTertiary}"
    rounded: "{rounded.full}"
    padding: "5px 10px"

  windowChrome:
    backgroundColor: "rgba(17, 17, 25, 0.85)"
    textColor: "{colors.textSecondary}"
    height: "36px"

  nodeCard:
    backgroundColor: "rgba(14, 14, 22, 0.82)"
    textColor: "{colors.textPrimary}"
    rounded: "{rounded.lg}"
    padding: "14px 16px"

  nodeCardActive:
    backgroundColor: "{components.nodeCard.backgroundColor}"
    textColor: "{colors.textPrimary}"
    rounded: "{rounded.lg}"
    padding: "14px 16px"

  aiCommandBar:
    backgroundColor: "rgba(8, 8, 18, 0.92)"
    textColor: "{colors.textPrimary}"
    rounded: "{rounded.full}"
    padding: "10px 16px"

  pill:
    backgroundColor: "rgba(10, 10, 18, 0.78)"
    textColor: "{colors.textSecondary}"
    rounded: "{rounded.xl}"
    padding: "8px 16px"
---

## Overview

AI-OS is a dark-first operating system shell with a **Retro-futuristic Terminal × Luxury Obsidian** aesthetic. The design language is built around three principles:

1. **Every interaction is a visual spectacle** — animations, glow effects, and transitions reward the user at every step.
2. **Depth through glass** — surfaces are layered glassmorphic panels (`backdrop-filter: blur(20px)`) that suggest spatial depth without heavy skeuomorphism.
3. **Signal through color** — glow colors are semantic. Each Space and each node status has its own color signature that is used consistently across borders, shadows, and indicators.

The system runs in a single dark mode. There is no light mode.

## Colors

**Background hierarchy** goes from absolute void (`#06060B`) through four elevations up to overlays. Never use pure black (`#000000`) — use `bgVoid` as the darkest surface.

**Accent gradient** (`#6C5CE7` → `#45B7FF`) is the primary brand mark. Used sparingly — primary buttons, active states, key highlights.

**Space glow palette** — each Space has its own glow color used for active indicators, border glows, and icon tints:
- Genesis (planning): Electric Violet `#B478FF`
- Notes: Cyan `#22D3EE`
- Workspace: Orange `#F97316`
- Design: Pink `#EC4899`
- Dashboard: Emerald `#10B981`
- Console: Purple `#8B5CF6`

**Genesis node status colors** — used for node card top borders, status dots, and glow shadows:
- `pending`: Amber `#F59E0B`
- `discussing`: Soft Violet `#A78BFA`
- `expanding`: Cyan `#22D3EE`
- `planned`: Emerald `#34D399`

**Text hierarchy**: Primary `#F1F5F9` for content, Secondary `#8892A6` for labels, Tertiary `#4A5568` for placeholder/disabled. Never use pure white.

**Borders** are always semi-transparent white at very low opacity (4%, 8%, 15%) — never solid borders.

## Typography

Two typefaces only:

- **Inter** — UI copy, body text, descriptions
- **JetBrains Mono** — ALL interface labels, node titles, status indicators, HUD elements, command bars

JetBrains Mono is the dominant voice of this interface. When in doubt, use mono. Apply `text-transform: uppercase` and `letter-spacing: 0.1em+` for labels and badges.

Font sizes follow an 8-step scale from `0.75rem` (9px equivalent) to `2.75rem`. Interface elements stay between xs–md. Headings rarely exceed lg.

## Layout

4px base grid. All spacing values are multiples of 4px.

**Shell geometry:**
- Dock: fixed at bottom center, `56px` tall, pill shape
- Status Tray: draggable, top-right by default
- Genesis header: draggable pill, top-left by default

**Genesis Canvas** uses an infinite pan/zoom canvas (`transform: translate + scale`). Node sizing is depth-based — root nodes are largest, leaf nodes smallest:
- Depth 0: `360px` wide
- Depth 1: `240px`
- Depth 2: `175px`
- Depth 3: `135px`
- Depth 4+: `110px`

Vertical connectors between levels are tall relative to horizontal gaps, making the tree shape visible when zoomed out (not a flat horizontal line).

## Elevation & Depth

Four shadow levels map to the background elevation system:

| Level | Shadow | Use |
|-------|--------|-----|
| sm | `0 1px 2px rgba(0,0,0,0.25)` | Inline elements |
| md | `0 4px 12px rgba(0,0,0,0.35)` | Cards, dropdowns |
| lg | `0 8px 32px rgba(0,0,0,0.45)` | Dock, panels |
| xl | `0 16px 48px rgba(0,0,0,0.5)` | Modals, windows |

Windows additionally use: `0 24px 80px rgba(0,0,0,0.55), 0 2px 8px rgba(0,0,0,0.3)`

**Glow shadows** — active/selected states add a colored `box-shadow` using the element's semantic color at 25–28% opacity. Example for an active Genesis node: `0 0 44px rgba(180,120,255,0.25)`.

## Shapes

Border radius follows a named scale. Key conventions:

- **Pill / full round** (`9999px`): Dock, Status Tray, AI Command Bar, badges
- **xl** (`16px`): Node cards, HUD panels, quick settings
- **lg** (`12px`): Buttons, inputs, popovers
- **md** (`8px`): Small chips, toggle handles
- **sm** (`6px`): Priority badges, tiny indicators

Never use sharp corners (`0px`) on interactive surfaces.

## Components

### Dock
Glassmorphic pill fixed at bottom center. Contains only **Desktop** and **Genesis** icons. Background `rgba(11,11,18,0.72)` with `backdrop-filter: blur(20px)`. Icons are `44×44px` with a 4px activity dot below the active one.

### Status Tray
Draggable pill (top-right by default). Shows AI status dot, NET connection dot, and clock in JetBrains Mono. Grab anywhere except the settings button to drag.

### Node Card (Genesis)
Glassmorphic card with a 2px status-colored top border. Width and padding scale with tree depth. Active state adds a pulsing ring animation and increased glow shadow. Hover lifts `translateY(-2px)`.

### AI Command Bar
Full-width floating pill anchored at bottom center of the Genesis canvas. Always visible. Shows active node context as a badge. Enter sends the command.

### HUD Pill
Small glassmorphic container (`rgba(10,10,18,0.78)`, `border-radius: 16px`) for grouping related HUD controls. Draggable.

## Do's and Don'ts

**Do:**
- Use JetBrains Mono for all interface labels, status text, and HUD elements
- Apply glow shadows to indicate active/selected state using the element's semantic color
- Keep animations present but fast (150–300ms) — `ease-out-soft` curve preferred
- Use `backdrop-filter: blur(20px)` on all floating panels
- Use semi-transparent borders only (never solid white/black borders)

**Don't:**
- Use pure black (`#000`) or pure white (`#FFF`) anywhere
- Add solid/opaque backgrounds to panels — always keep glass transparency
- Use light mode colors or high-contrast flat colors
- Add more than 2 typefaces
- Place interactive elements without hover/active animation feedback
- Use the accent gradient for more than one primary action per screen

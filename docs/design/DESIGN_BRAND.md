# Lumio Design Brand & System Specification

> **Lumio Engineering Workbench** is a professional, desktop-first (Windows, macOS, Linux) system-design and system-simulation tool for cloud architects. It prioritizes a **Dark-First Engineering Workbench** aesthetic with solid skeuomorphism, rounded corners, layered elevation, and strict token-based architecture.

---

## 1. Color Palette (Dark-First Default)

Lumio is built upon a precision dark-mode color foundation designed for high-density engineering workspaces and prolonged simulation sessions.

### Surfaces & Backgrounds
- **Canvas (`--color-canvas`)**: `#0B0F14` — Deep workstation background workspace.
- **Surface-1 (`--color-surface-1`)**: `#111821` — Base container panels and app shell elements.
- **Surface-2 (`--color-surface-2`)**: `#18222D` — Raised cards, toolbars, and active elements.
- **Surface-3 (`--color-surface-3`)**: `#202C38` — Floating inspectors, dialog headers, and prominent containers.

### Borders & Dividers
- **Border (`--color-border`)**: `#2A3745` — Structural borders separating panels and component boundaries.

### Typography
- **Text Primary (`--color-text-primary`)**: `#E8EDF3` — High-contrast labels, headers, and primary data values.
- **Text Secondary (`--color-text-secondary`)**: `#A0ADBA` — Subtitles, metadata, and muted indicators.

### Accents & Statuses
- **Accent (`--color-accent`)**: `#4C9AFF` — Primary interactive highlights, active states, and focus rings.
- **Success (`--color-success`)**: `#36B37E` — Verified health, operational metrics, and success feedback.
- **Warning (`--color-warning`)**: `#F5B942` — Capacity thresholds and reliability warnings.
- **Danger (`--color-danger`)**: `#F06464` — Critical errors and security vulnerabilities.
- **Info (`--color-info`)**: `#58B8D8` — Simulation data and informative telemetry.

### Semantic Canvas Overlays
- **Critical Security (`#F06464`)**: Highlights security breaches and vulnerable trust boundaries.
- **Capacity / Reliability Warning (`#F5B942`)**: Flags bottlenecks, rate limits, and failover risks.
- **Simulation Info (`#58B8D8`)**: Displays packet flow, latency, and telemetry metrics.
- **Verified (`#36B37E`)**: Confirms architectural rule compliance and test success.

---

## 2. Radius Scale & Usage

Lumio enforces an all-rounded radius scale (`0` and `2` pixel radii are strictly prohibited):
- **xs (`4px`)**: Inline badges, small status indicators, and compact tags.
- **sm (`8px`)**: Form inputs, buttons, and compact controls.
- **md (`12px`)**: Standard cards, component catalog items, and inner containers.
- **lg (`16px`)**: Workspace panels, dialog boxes, and sidebars.
- **xl (`20px`)**: Large structural containers and collapsible drawers.
- **2xl (`24px`)**: Major workspace surfaces and presentation mode pods.
- **full (`9999px`)**: Circular avatars, pills, and indicator badges.

---

## 3. Spacing System (4px Base)

All margins, paddings, and layout gaps adhere strictly to a 4px grid multiple:
- `1` = 4px
- `2` = 8px
- `3` = 12px
- `4` = 16px
- `5` = 20px
- `6` = 24px
- `8` = 32px
- `10` = 40px
- `12` = 48px

---

## 4. Elevation & Shadow Progression (E0–E5 + Inset)

Solid skeuomorphism relies on structured shadow depth and micro-highlight borders rather than glowing effects.

- **E0 (Flat Canvas)**: `none`
  - *Usage*: Base background canvas.
- **E1 (Standard Panels)**: `0 1px 3px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.04)`
  - *Usage*: Shell rails, status bars, and docked panels.
- **E2 (Cards / Elevated Controls)**: `0 4px 6px -1px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.06)`
  - *Usage*: Architecture nodes, toolbar buttons, and interactive cards.
- **E3 (Popovers / Dropdowns)**: `0 10px 15px -3px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.08)`
  - *Usage*: Context menus, dropdown lists, and floating tooltips.
- **E4 (Floating Inspectors / Dialogs)**: `0 20px 25px -5px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.1)`
  - *Usage*: Properties panel, inspectors, and modal sheets.
- **E5 (Critical Overlays / Modals)**: `0 25px 50px -12px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(255, 255, 255, 0.1)`
  - *Usage*: System-blocking confirmation modals and critical dialogs.
- **Inset (Recessed Controls)**: `inset 0 2px 4px rgba(0, 0, 0, 0.6), inset 0 1px 2px rgba(0, 0, 0, 0.4)`
  - *Usage*: Text inputs, LCD readouts, wells, and toggles.

---

## 5. Typography

- **UI Sans (`--font-sans`)**: `Inter` (bundled locally via Google Fonts / `@font-face`), fallback to system sans-serif. Used for all UI labels, menus, descriptions, and headings.
- **Technical Monospace (`--font-mono`)**: `JetBrains Mono` (bundled locally), fallback to monospace. Used for code blocks, architecture identifiers, metrics, logs, and coordinates.

---

## 6. Component Metrics, Animation, & Z-Index

- **Component Heights**: Compact (`28px`), Standard (`36px`), Large (`44px`).
- **Icon Sizes**: Small (`14px`), Standard (`16px`), Large (`20px`).
- **Animation**: Fast (`100ms`), Normal (`150ms`), Slow (`250ms`) with smooth cubic-bezier easings (`cubic-bezier(0.4, 0, 0.2, 1)`).
- **Z-Index Layers**: Base (`0`), Dropdown (`50`), Modal (`100`), Tooltip (`200`).

---

## 7. Interaction States

Every interactive control in Lumio must support:
1. `default`
2. `hover`
3. `focus`
4. `active`
5. `selected`
6. `disabled`
7. `loading`
8. `success`
9. `warning`
10. `error`

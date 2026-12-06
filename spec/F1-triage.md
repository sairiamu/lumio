# F1: Triage Report of 11 UI Defects

This document provides a read-only triage of the 11 UI defects (D1–D11) identified in the Lumio repository, detailing symptoms, affected files and line ranges, root-cause hypotheses with evidence, confidence levels, proposed fix sites, and mapping to subsequent implementation prompts (F2–F7).

---

## Defect Summary Table

| ID | Symptom | Files & Line Ranges | Root-Cause Hypothesis & Evidence | Confidence | Proposed Fix Site | Prompt Mapping |
|----|---------|---------------------|----------------------------------|------------|-------------------|----------------|
| **D1** | Red "LUMIO CORE ACTIVE \| <time>" banner fixed bottom-left; overlaps status bar and tool rail; frozen launch timestamp. | [src/main.tsx](file:///c:/dev/lumio/src/main.tsx#L61-L63) | Debug banner injected directly into root render with fixed positioning and high z-index (`z-[9999]`), overlapping layout shell chrome. | High | [src/main.tsx](file:///c:/dev/lumio/src/main.tsx#L61-L63) | F3 (De-glass & Dev Artifact Removal) |
| **D2** | Stray purple "Lumio" badge floating at top-left of canvas; collides with Shape Library title. | [src/pages/ElementalSketch.tsx](file:///c:/dev/lumio/src/pages/ElementalSketch.tsx#L33-L39) | Visual debug indicator hardcoded into `ElementalSketch` with absolute positioning and high z-index (`z-100`). | High | [src/pages/ElementalSketch.tsx](file:///c:/dev/lumio/src/pages/ElementalSketch.tsx#L33-L39) | F3 (De-glass & Dev Artifact Removal) |
| **D3** | Blank canvas while status bar says "7 Elements"; tool rail and bottom toolbar absent; status bar floats mid-viewport. | [src/components/shell/StatusBar.tsx](file:///c:/dev/lumio/src/components/shell/StatusBar.tsx#L25-L30), [src/app/AppShell.tsx](file:///c:/dev/lumio/src/app/AppShell.tsx#L12-L48) | Status bar tracking notification uses `absolute left-1/2 -translate-x-1/2` without relative container binding; tool rail/toolbar hidden in presentation/focus modes. | High | [src/components/shell/StatusBar.tsx](file:///c:/dev/lumio/src/components/shell/StatusBar.tsx#L25-L30) | F4 (Layout & Scroll Architecture) |
| **D4** | Command palette: backdrop blur; first row clipped under sticky search header; square white scrollbar thumb; "Toggle Dark/Light" row has no icon; no row active state. | [src/components/modals/CommandPalette.tsx](file:///c:/dev/lumio/src/components/modals/CommandPalette.tsx#L72-L135) | Uses forbidden `backdrop-blur-sm`, hardcoded dark hex background (`#0F1117/90`), and unstyled scrollbars/icons. | High | [src/components/modals/CommandPalette.tsx](file:///c:/dev/lumio/src/components/modals/CommandPalette.tsx#L72-L135) | F3 / F7 (De-glass & Overlays) |
| **D5** | Shape Library: translucent dark panel in light theme; placeholder & tile labels unreadable; overlaps tool rail and bottom floating toolbar. | [src/components/panels/ShapeLibrary.tsx](file:///c:/dev/lumio/src/components/panels/ShapeLibrary.tsx#L69-L160) | Hardcoded inline styles (`backgroundColor: 'rgba(37, 40, 48, 0.85)'`, `backdropFilter: 'blur(24px)'`) and fixed positioning (`left-16 top-1/2`) ignoring theme tokens. | High | [src/components/panels/ShapeLibrary.tsx](file:///c:/dev/lumio/src/components/panels/ShapeLibrary.tsx#L69-L160) | F7 (Panels & Overlays) |
| **D6** | Left tool rail is clipped at the bottom (last icon cut off) and does not scroll. | [src/components/toolbar/ToolBar.tsx](file:///c:/dev/lumio/src/components/toolbar/ToolBar.tsx#L40-L90), [src/app/shell.css](file:///c:/dev/lumio/src/app/shell.css#L30-L38) | Rail uses fixed width (48px) and flex column without vertical scrolling (`overflow-y-auto`) when tool count exceeds viewport height. | High | [src/components/toolbar/ToolBar.tsx](file:///c:/dev/lumio/src/components/toolbar/ToolBar.tsx#L40-L90), [src/app/shell.css](file:///c:/dev/lumio/src/app/shell.css#L30-L38) | F4 / F6 (Layout & Shell Chrome) |
| **D7** | Some nodes render with no fill/border (label + handles only); handles float at invisible bounds. | [src/components/nodes/BaseNode.tsx](file:///c:/dev/lumio/src/components/nodes/BaseNode.tsx#L150-L178), [src/components/nodes/RectNode.tsx](file:///c:/dev/lumio/src/components/nodes/RectNode.tsx#L8-L19) | Missing default background token resolution when `typedData.clayColor` is unassigned or inherits transparent defaults. | Medium | [src/components/nodes/BaseNode.tsx](file:///c:/dev/lumio/src/components/nodes/BaseNode.tsx#L150-L178) | F5 (Nodes & Edges) |
| **D8** | Node label color logic inconsistent across themes; white on light mint (~1.5:1) in dark theme. | [src/components/nodes/BaseNode.tsx](file:///c:/dev/lumio/src/components/nodes/BaseNode.tsx#L198-L230), [src/design/themes/](file:///c:/dev/lumio/src/design/themes/) | Hardcoded text color classes (`text-text` / `text-white`) failing WCAG AA contrast against specific pastel clay fill tones. | High | [src/components/nodes/BaseNode.tsx](file:///c:/dev/lumio/src/components/nodes/BaseNode.tsx#L198-L230) | F2 / F5 (Design Tokens & Nodes) |
| **D9** | Off-identity colors in use: indigo, purple, mint green, red. | [src/components/panels/ShapeLibrary.tsx](file:///c:/dev/lumio/src/components/panels/ShapeLibrary.tsx#L45-L150), [src/components/toolbar/ToolBar.tsx](file:///c:/dev/lumio/src/components/toolbar/ToolBar.tsx#L50-L80) | Legacy Tailwind utility colors (`indigo-500`, `purple-500`, `emerald-600`, `red-600`) bypassing the Drafting Desk restricted palette (yellow, blue, white, navy ink). | High | [src/components/panels/ShapeLibrary.tsx](file:///c:/dev/lumio/src/components/panels/ShapeLibrary.tsx#L45-L150) | F2 (Design Tokens & Palette Enforcement) |
| **D10** | Properties panel not visible although nodes show selection handles; missing scroll when content exceeds height. | [src/app/AppShell.tsx](file:///c:/dev/lumio/src/app/AppShell.tsx#L35-L42), [src/components/panels/PropertiesPanel.tsx](file:///c:/dev/lumio/src/components/panels/PropertiesPanel.tsx#L12-L28) | Driven by `isPanelOpen` store flag which may be toggled closed; missing or constrained container height preventing scroll. | High | [src/app/AppShell.tsx](file:///c:/dev/lumio/src/app/AppShell.tsx#L35-L42), [src/components/panels/PropertiesPanel.tsx](file:///c:/dev/lumio/src/components/panels/PropertiesPanel.tsx#L12-L28) | F4 / F7 (Layout & Panels) |
| **D11** | Flat UI (no consistent elevation) and mixed corner radii including square corners. | [src/design/primitives/](file:///c:/dev/lumio/src/design/primitives/), [src/components/panels/PropertiesPanel.tsx](file:///c:/dev/lumio/src/components/panels/PropertiesPanel.tsx#L15) | Inconsistent application of primitive tokens, mixing hardcoded `rounded-none`, `rounded-lg`, and flat borders without skeuomorphic shadow/border styling. | High | [src/design/primitives/](file:///c:/dev/lumio/src/design/primitives/), [src/components/panels/PropertiesPanel.tsx](file:///c:/dev/lumio/src/components/panels/PropertiesPanel.tsx#L15) | F2 / F3 / F7 (Tokens, Primitives & Panels) |

---

## Detailed Codebase Audit Metrics

### (a) CSS Property & Class Grep Counts (`src/`)
- **`backdrop-filter` / `backdrop-blur`**: 21 occurrences across modals, shape library, node popovers, and canvas controls.
- **Alpha Background Surfaces (`bg-[a-z]+/[0-9]+` e.g. `bg-black/40`, `bg-white/5`, `bg-slate-900/50`)**: 45 occurrences.
- **`rgba(` values**: 12 occurrences in `src/` (and ~310 project-wide including external dependencies/dist).
- **Corner Radii (`rounded-` variants)**: 115 occurrences (`rounded`, `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-xl`, `rounded-2xl`, `rounded-3xl`, `rounded-full`).
- **`rounded-none`**: 3 occurrences (explicitly used in properties panel and menu primitives).
- **`box-shadow` / `shadow-`**: 65 occurrences (`shadow-xl`, `shadow-2xl`, `shadow-inner`, custom box-shadow strings).
- **Overflow Rules**:
  - Left Tool Rail (`.lumio-shell-rail`): `width: 48px`, `overflow: hidden` (causes clipping when tools exceed height).
  - Properties Panel (`PropertiesPanel.tsx`): Wrapped in `<ScrollArea>`, but outer container height constraints can clip content if flex layout is misconfigured.
  - Shape Library (`ShapeLibrary.tsx`): Fixed dimensions (`w-[300px] h-[500px]`), inner scroll containers with `overflow-y-auto`.
  - Command Palette (`CommandPalette.tsx`): `max-h-[400px]` with `overflow-y-auto`.

### (b) Z-Index Inventory & Stacking Conflicts
- **`z-20`**: Alignment guides (`AlignmentGuides.tsx`).
- **`z-30`**: Canvas zoom/controls (`CanvasControls.tsx`).
- **`z-40`**: AppShell structural elements (Left rail, Right inspector, Status bar).
- **`z-50`**: Floating panels and menus (Context menu, Shape library, Architecture catalog/validation, Component palette).
- **`z-[60]`**: Theme picker modal (`ThemePicker.tsx`).
- **`z-[100]`**: Modals and search overlays (Export, Help, Project type, Share, Template, Node search, Presentation controls).
- **`z-[150]`**: AppShell top title bar (`TitleBar.tsx`).
- **`z-[200]`**: Setup modal and tooltips.
- **`z-[250]`**: Dropdown menus (`Menu.tsx`).
- **`z-[300]`**: Presentation finished overlay.
- **`z-[999]`**: Command palette backdrop.
- **`z-[1000]`**: Expanded node / card full-screen viewports.
- **`z-[2000]`**: Card node inner modals.
- **`z-[9999]`**: Toasts, draggable pods, and the debug "LUMIO CORE ACTIVE" banner (`main.tsx`).
*Conflict Analysis*: Hardcoded arbitrary z-indices (`z-50` through `z-[9999]`) frequently conflict with layout shell chrome and modal dialogs, causing overlays to render beneath canvas elements or tool rails to obscure floating panels.

### (c) Status of `src/design/` vs Missing Elements
- **Existing**:
  - Tokens: `primitive.json`, `semantic.json`, `material.json`, `component.json`.
  - Primitives: 15 components (`Badge`, `Button`, `Divider`, `Field`, `IconButton`, `Input`, `Kbd`, `Menu`, `Panel`, `PanelHeader`, `ScrollArea`, `Select`, `Tabs`, `Toggle`, `Tooltip`, `index.ts`, `primitives.test.tsx`).
  - Themes: `vellum.css`, `blueprint.css`, `tokens.css`, `legacy-aliases.css`.
  - Build/Check Scripts: `build-tokens.mjs`, `check-tokens.mjs`, `token-allowlist.json`.
- **Missing / Pending Integration**:
  - Full removal of legacy glassmorphism (`backdrop-blur`) across all panels and modals (targeted in F3).
  - Complete tokenization of node background fills and text contrast rules across Vellum and Blueprint themes (targeted in F2/F5).
  - Consistent elevation and border styling across all shell chrome and property panels (targeted in F6/F7).

### (d) Node Kinds and Default Fill Resolution
- **Existing Node Kinds**:
  - Standard Canvas Nodes: `RectNode`, `CircleNode`, `DiamondNode`, `TextNode`, `CardNode`, `GroupNode`, `UniversalNode`.
  - Circuit Nodes (8 variants): `ArduinoUnoNode`, `BreadboardNode`, `BuzzerNode`, `LEDNode`, `PotentiometerNode`, `PushbuttonNode`, `ResistorNode`, `ServoNode`.
- **Default Fill Resolution**:
  - Resolved primarily in `BaseNode.tsx` via `clayColor = "var(--node-default-bg)"` or `typedData.clayColor`, falling back to theme surface tokens or custom fill properties stored in `NodeData`.

---

## Top 3 Findings That Most Change the Plan

1. **Widespread Glassmorphism & Backdrop-Blur Dependencies (D4, D5)**:
   - *Impact*: 21 instances of `backdrop-filter` / `backdrop-blur` remain across modals, shape libraries, and canvas floating panels, directly violating the Drafting Desk visual identity (ADR-0003). F3 must be expanded to systematically purge all backdrop blur effects and replace them with solid token-based surfaces and subtle box-shadows.
2. **Hardcoded Off-Identity Palette Usage (D9)**:
   - *Impact*: Hardcoded Tailwind utility classes (`indigo-500`, `purple-500`, `emerald-600`, `red-600`) are scattered across UI components (e.g., shape library, toolbars, badges), clashing with the restricted Drafting Desk palette (yellow, blue, white, navy ink). Token enforcement in `check-tokens.mjs` and component refactoring in F2/F7 must purge these colors.
3. **Shell Layout & Overflow Deficits (D3, D6, D10)**:
   - *Impact*: Fixed-size unscrollable tool rails (D6), floating status bar tracking banners breaking grid flow (D3), and properties panel scrolling/visibility issues (D10) indicate that the AppShell layout grid requires strict overflow management and flex containment fixes in F4 and F6.

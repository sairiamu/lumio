# Lumio Frontend & Design-Brand Migration Plan

> **Goal**: Audit the current Lumio frontend architecture and establish a comprehensive migration plan to transition from a light, flat whiteboard UI into a **"Dark-First Engineering Workbench"** featuring solid skeuomorphism, rounded corners, layered elevation, and a strict token-based design system.

---

## 1. Confirmed Stack & Versions

- **Framework**: React 19.1.0 (`react`, `react-dom`)
- **Language**: TypeScript ~5.8.3 (`typescript`)
- **Styling**: Tailwind CSS v4 (`tailwindcss`, `@tailwindcss/vite`, `@tailwindcss/postcss` v4.3.0) combined with CSS design tokens (`src/design/tokens.css`, `src/design/themes/vellum.css`, `src/design/themes/blueprint.css`)
- **Canvas Engine**: `@xyflow/react` v12.11.0 (React Flow)
- **State Management**: `zustand` v5.0.14 (`useCanvasStore`)
- **Icons**: `lucide-react` v1.17.0
- **Hardware / Circuit Elements**: `@wokwi/elements` v1.9.2
- **Desktop Shell**: Tauri v2 (`@tauri-apps/api`, `@tauri-apps/plugin-dialog`, `@tauri-apps/plugin-fs`, `@tauri-apps/plugin-opener`, `@tauri-apps/plugin-process`, `@tauri-apps/plugin-updater`)
- **Font Loading**: Google Fonts preconnected and loaded in [`index.html`](file:///C:/dev/lumio/index.html):
  - **Sans**: `Inter` (`wght@400;500;600`)
  - **Mono**: `JetBrains Mono` (`wght@400;500`)
  - **Brand / Headings**: `Sora` (`wght@600;700`)

---

## 2. Directory Map of UI Code

- **App Shell & Root Layout**:
  - `src/App.tsx` — Root React component
  - `src/app/AppShell.tsx` — Application layout shell (top bar, left rail, center canvas, right inspector, status bar)
  - `src/app/shell.css` — Shell grid and structural styling
  - `src/index.css` — Tailwind v4 import, CSS theme variables, global resets, and workbench utilities
- **Shell & Navigation Chrome**:
  - [`src/components/shell/TitleBar.tsx`](file:///C:/dev/lumio/src/components/shell/TitleBar.tsx) — Top window drag region, File menu, project name, save indicator, command palette trigger, grid toggle, presentation mode, help menu, window controls (minimize, maximize, close)
  - [`src/components/shell/StatusBar.tsx`](file:///C:/dev/lumio/src/components/shell/StatusBar.tsx) — Bottom status bar (Workbench Mode / Freehand, capacity, zoom level, tracking indicator)
  - `src/components/shell/PresentationControls.tsx`, `PresentationFinishedOverlay.tsx`, `SplashScreen.tsx`, `UpdateBanner.tsx`
- **Toolbar & Action Rails**:
  - [`src/components/toolbar/ToolBar.tsx`](file:///C:/dev/lumio/src/components/toolbar/ToolBar.tsx) — Left vertical tool rail (Select, Rectangle, Circle, Diamond, Text, Card, Draw, Eraser, Shape Library, Architecture Catalog, Architecture Guard, Templates, Export)
  - `src/components/toolbar/ToolButton.tsx`, `PenToolbar.tsx`
- **Canvas Engine & Viewports**:
  - `src/components/canvas/DiagramCanvas.tsx` — Main React Flow diagram canvas
  - `src/components/canvas/CanvasControls.tsx` — Floating bottom canvas control bar (undo/redo, zoom, layout, grid, fit, minimap, simulation trigger)
  - `src/components/canvas/CircuitCanvas.tsx`, `FreehandCanvas.tsx`, `CustomEdge.tsx`, `WireEdge.tsx`, `ContextMenu.tsx`, `NodeSearch.tsx`, `AlignmentGuides.tsx`, `ExpandedNode.tsx`, `CanvasWrapper.tsx`
- **Nodes & Circuit Primitives**:
  - `src/components/nodes/BaseNode.tsx`, `CardNode.tsx`, `CircleNode.tsx`, `DiamondNode.tsx`, `GroupNode.tsx`, `RectNode.tsx`, `TextNode.tsx`, `UniversalNode.tsx`, `circuit/`
- **Properties & Inspection Panels**:
  - `src/components/panels/PropertiesPanel.tsx`, `EdgePropertiesPanel.tsx`, `ArchitectureCatalogPanel.tsx`, `ArchitectureValidationPanel.tsx`, `ShapeLibrary.tsx`, `ComponentPalette.tsx`, `ColourPicker.tsx`, `DynamicCatalogProperties.tsx`, `RelationshipSelector.tsx`, `SemanticIdentity.tsx`, `SemanticSelector.tsx`, `TechnologySelector.tsx`
- **Modals & Overlays**:
  - `src/components/modals/CommandPalette.tsx`, `ExportModal.tsx`, `HelpModal.tsx`, `PresentationSetupModal.tsx`, `ProjectTypeModal.tsx`, `ShareModal.tsx`, `TemplateModal.tsx`, `ThemePicker.tsx`
- **Design System Primitives**:
  - `src/design/primitives/` (`Button.tsx`, `IconButton.tsx`, `Input.tsx`, `Select.tsx`, `Tabs.tsx`, `Toggle.tsx`, `Tooltip.tsx`, `Badge.tsx`, `Bezel.tsx`, `Divider.tsx`, `Field.tsx`, `Kbd.tsx`, `Key.tsx`, `Lcd.tsx`, `Led.tsx`, `Menu.tsx`, `Panel.tsx`, `PanelHeader.tsx`, `Plate.tsx`, `ScrollArea.tsx`, `index.ts`)
  - `src/design/tokens.css`, `src/design/themes/vellum.css`, `src/design/themes/blueprint.css`
  - `src/design/tokens/*.json` (`primitive.json`, `semantic.json`, `material.json`, `component.json`)

---

## 3. Inventory of Hardcoded Visual Values

While Lumio features a token build script (`scripts/build-tokens.mjs`) and static check script (`scripts/check-tokens.mjs`) for border radii and solidity, inline styles and component files still contain explicit hex literals, hardcoded pixel values, and box-shadows.

### File-by-File Visual Debt & Offender Counts
1. **`src/components/nodes/CardNode.tsx`** (~18 occurrences): Hardcoded dynamic accent colors (`backgroundColor: accentColor`), inline handle sizing (`width: 8, height: 8`), and border styles.
2. **`src/components/nodes/BaseNode.tsx`** (~14 occurrences): Inline dimension styles, flex layouts, font sizes (`10px`), and hardcoded borders (`background: 'var(--border)'`).
3. **`src/components/panels/ColourPicker.tsx`** (~12 occurrences): Color swatch hex backgrounds (`style={{ backgroundColor: color }}`).
4. **`src/components/panels/EdgePropertiesPanel.tsx`** (~8 occurrences): Inline color swatch fills and custom slider styles.
5. **`src/components/toolbar/PenToolbar.tsx`** (~6 occurrences): Dynamic brush color fills and stroke width indicators (`style={{ width: width.value + 4, height: width.value + 4 }}`).
6. **`src/components/shell/SplashScreen.tsx`** (~4 occurrences): Hardcoded animation delays (`0s`, `-1s`) and fixed glow circle dimensions (`300px`, `250px`, `200px`).
7. **`src/components/canvas/ContextMenu.tsx`** (~3 occurrences): Absolute positioning coordinates (`clampedPos.left`, `top`) and fallback colors (`var(--accent)`).
8. **`src/components/presentation/DraggablePod.tsx`** (~3 occurrences): Inline shadow calculations (`0 0 30px 5px var(--accent-light)`).
9. **`src/components/canvas/ExpandedNode.tsx`** (~2 occurrences): Dynamic clay color fallback overrides (`node.data.clayColor || 'var(--accent)'`).
10. **`src/components/modals/ThemePicker.tsx`** (~3 occurrences): Inline color preview circles (`w-2.5 h-2.5`, `backgroundColor: theme.colors.accent`).

---

## 4. Inventory of Components by Layer

### Layer 1: Shell & Application Chrome
- **`TitleBar`**: Window drag region, brand logo, File dropdown menu, Commands pill, Grid toggle pill, project badge, dirty state indicator (`Led`), presentation mode, help center menu, window control buttons (minimize, maximize, close).
- **`StatusBar`**: System Workbench / Freehand mode badge (`Led` + `Plate`), capacity counter (`Lcd`), relation tracking alert banner, zoom display (`Lcd`).
- **`AppShell`**: Layout orchestrator managing flex column/row hierarchy across top bar, left rail, center canvas, right inspector, and status bar.

### Layer 2: Toolbar & Action Rails
- **`ToolBar`**: Left vertical tool rail containing drafting tools (Select, Rectangle, Circle, Diamond, Text, Card, Draw, Eraser), library triggers (Shape Library, Architecture Catalog, Architecture Guard), and bottom utilities (Templates, Export).

### Layer 3: Canvas Chrome & Overlays
- **`CanvasControls`**: Floating bottom control bar for undo/redo, zoom controls, layout engine triggers, grid toggling, fit view, minimap, and simulation execution.
- **`ContextMenu`**: Right-click canvas/node context menu.
- **`AlignmentGuides` & `NodeSearch`**: Overlay guides and quick search popover.

### Layer 4: Canvas Nodes & Edges
- **Nodes (`BaseNode`, `CardNode`, `CircleNode`, `DiamondNode`, `GroupNode`, `RectNode`, `TextNode`, `UniversalNode`)**: Structured architecture and wireframe components.
- **Circuit Nodes (`BaseCircuitNode`, `ArduinoUnoNode`, `BreadboardNode`, `LEDNode`, etc.)**: Wokwi-powered electronic and hardware component models.
- **Edges (`CustomEdge`, `WireEdge`)**: Animated and annotated connector wires with signal flow states.

### Layer 5: Design System Primitives (`src/design/primitives/`)
- **Surface & Structural**: `Panel`, `PanelHeader`, `Plate`, `Bezel`, `Divider`, `ScrollArea`
- **Interactive Controls**: `Button`, `IconButton`, `Input`, `Select`, `Tabs`, `Toggle`, `Tooltip`
- **Instruments & Indicators**: `Led`, `Lcd`, `Key`, `Kbd`, `Badge`, `Field`

### Layer 6: Modals & Panels
- **Panels**: `PropertiesPanel`, `EdgePropertiesPanel`, `ArchitectureCatalogPanel`, `ArchitectureValidationPanel`, `ShapeLibrary`, `ComponentPalette`.
- **Modals**: `CommandPalette`, `ExportModal`, `HelpModal`, `PresentationSetupModal`, `ProjectTypeModal`, `ShareModal`, `TemplateModal`, `ThemePicker`.

---

## 5. Root Cause Analysis: Clipped Left Toolbar on 1080p

- **Affected File & Line**: [`src/app/shell.css` (lines 31-41)](file:///C:/dev/lumio/src/app/shell.css#L31-L41) and [`src/components/toolbar/ToolBar.tsx` (lines 35-42)](file:///C:/dev/lumio/src/components/toolbar/ToolBar.tsx#L35-L42).
- **Root Cause**:
  1. The left tool rail container (`.lumio-shell-rail`) specifies `width: 48px;` and `overflow-y: auto; overflow-x: hidden;`, but sits inside `.lumio-shell-body` with `flex: 1` and `min-height: 0`.
  2. Inside [`ToolBar.tsx`](file:///C:/dev/lumio/src/components/toolbar/ToolBar.tsx), the root element uses `h-full flex flex-col items-center py-3 gap-2 ... custom-scrollbar overflow-y-auto`.
  3. `.custom-scrollbar` in `src/index.css` sets:
     ```css
     .custom-scrollbar {
       scrollbar-width: none;
       -ms-overflow-style: none;
     }
     .custom-scrollbar::-webkit-scrollbar {
       display: none;
     }
     ```
     This hides the scrollbar entirely. Combined with mouse event blockers (`nowheel nopan nodrag`), users on vertical 1080p displays (where viewport height minus 40px top bar and 24px status bar leaves ~1016px, but tool buttons + shape library + architecture catalog + guard + templates + export exceed this vertical footprint) cannot scroll the toolbar. Consequently, the bottom items (Templates and Export) are clipped or rendered completely out of view.

---

## 6. Current Theming Mechanism & Tailwind Integration

- **Theming Mechanism**:
  - Lumio uses a dual CSS variable theme architecture rooted in [`src/index.css`](file:///C:/dev/lumio/src/index.css) and generated theme files [`src/design/themes/vellum.css`](file:///C:/dev/lumio/src/design/themes/vellum.css) (Light) and [`src/design/themes/blueprint.css`](file:///C:/dev/lumio/src/design/themes/blueprint.css) (Dark).
  - Theme switching is controlled via the `data-theme` attribute on `<html>` (`[data-theme='dark']` or `[data-theme='light']`), initialized via an inline script in [`index.html`](file:///C:/dev/lumio/index.html) reading `localStorage` or OS preference.
- **Tailwind Integration**:
  - Tailwind CSS v4 is used via `@tailwindcss/vite` and `@import "tailwindcss";` in [`src/index.css`](file:///C:/dev/lumio/src/index.css).
  - Custom design tokens are mapped into Tailwind's `@theme` block in [`src/index.css`](file:///C:/dev/lumio/src/index.css) and [`src/design/tokens.css`](file:///C:/dev/lumio/src/design/tokens.css) (e.g., `--color-surface-base`, `--color-surface-panel`, `--color-accent-primary`, etc.), allowing utility classes like `bg-[var(--surface-panel)]` or semantic token classes to reference CSS custom properties directly.

---

## 7. Proposed Migration Order, Risks, & Alternative Token Layer Approach

### Migration Order (Staged Execution)
1. **Phase 1: Foundation & Layout Fixes**
   - Fix left toolbar scrolling and overflow by removing conflicting pointer-event locks and ensuring `.lumio-shell-rail` uses proper flex scrolling without hiding functionality on 1080p.
   - Standardize all status bar colors to align with the professional dark-first workbench palette.
2. **Phase 2: Token Solidification & Hardcoded Value Removal**
   - Refactor inline hex/rgb colors and box-shadows in high-offender components (`CardNode.tsx`, `BaseNode.tsx`, `ColourPicker.tsx`, etc.) to use design system primitives (`Plate`, `Key`, `Bezel`, `Lcd`, `Led`) and CSS variables.
3. **Phase 3: Skeuomorphic Elevation & Surface Layering**
   - Implement solid skeuomorphic bevels (`--bevel-raised`, `--instrument-bezel`) and layered elevations (`--elevation-1` through `--elevation-4`) across panels, cards, and modal dialogs.
4. **Phase 4: Verification & Automated Linting**
   - Expand `scripts/check-tokens.mjs` to enforce zero raw hex/rgb literals outside `src/design/`, ensuring strict adherence to AGENTS.md rules.

### Risks
- **Visual Regression**: Changing hardcoded background colors to CSS variables might impact contrast or hierarchy if dark theme tokens are not properly contrasted against `#0D0F12` / `#161920`.
- **Layout Reflows**: Adjusting tool rail sizing or scroll containers might alter React Flow canvas bounds.

### Alternative Approach for the Token Layer (Trade-offs & Recommendation)
- **Alternative A: TypeScript Token Object compiled to CSS Variables (Current/Generated Approach)**
  - *Pros*: Centralized JSON source of truth (`primitive.json`, `semantic.json`, etc.), automated build scripts (`tokens:build`), compile-time validation (`tokens:check`).
  - *Cons*: Requires running a build script when tokens change; extra build step in pipeline.
- **Alternative B: Pure CSS Custom Properties + Tailwind v4 Theme Extension**
  - *Pros*: Native CSS variables, zero build scripts needed for tokens, instant IDE autocomplete.
  - *Cons*: Harder to enforce strict Solidity and automated contrast/elevation validation across multi-file JSON schemas.
- **Recommendation**: **Retain and strengthen Alternative A (JSON-driven token pipeline)**. It aligns with Lumio's strict architectural guardrails (AGENTS.md rule: *"No hand-edits to generated token files"* and *"No raw color literals outside src/design/"*), providing automated safety checks against visual regressions.

---

## 8. Explicit Assumptions to Confirm

1. **Desktop-Only Scope**: Lumio remains strictly desktop-first (Windows, macOS, Linux via Tauri v2) with zero mobile or touch-gesture requirements.
2. **Dark-First Brand Identity**: The default startup theme is exclusively dark ("Blueprint" workstation aesthetic `#0D0F12` / `#161920`), with light mode ("Vellum") supported as an alternative workbench profile.
3. **Canvas Engine Preservation**: `@xyflow/react` and existing custom node architectures will not be replaced or rewritten; styling updates will apply via CSS variables and design system primitives.
4. **Build-Time Token Validation**: `npm run lint` will continue to enforce token solidity, border-radius rules, and WCAG contrast ratios via `scripts/check-tokens.mjs`.

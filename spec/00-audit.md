# Lumio Repository Audit Report

## a. Actual Directory Tree of `src/` (2-3 Levels) with One-Line Purpose per Folder

- `src/`
  - `assets/` — Static assets, brand logos, and SVGs.
  - `components/` — React UI components and workspace interaction modules.
    - `canvas/` — React Flow canvas renderers, edge types, search, and viewport overlays.
    - `modals/` — Dialog modals for export, templates, settings, help, and sharing.
    - `nodes/` — Custom node components (BaseNode, CardNode, TextNode, etc.).
      - `circuit/` — Wokwi electrical circuit component wrappers (Arduino, LED, Resistor, etc.).
    - `panels/` — Sidebar property inspector panels, shape library, and catalog selectors.
    - `presentation/` — Presentation mode navigation pods and slide counters.
    - `shell/` — Application shell chrome, title bar, status bar, and splash screen.
    - `toolbar/` — Drawing toolbars and tool buttons.
    - `ui/` — Reusable UI primitives (e.g., Toast notifications).
  - `config/` — Configuration constants and layout setup.
  - `data/` — Static catalog data, templates, component libraries, and provider definitions.
    - `providers/` — Technical stack provider definitions and catalog item registry data.
  - `domains/` — Domain-specific core logic and data structures.
    - `architecture/` — Architecture schema migration utilities and domain types.
  - `hooks/` — Custom React hooks for shortcuts, file I/O, export, timers, and theme management.
  - `lib/` — Core layout engine and adapter modules.
    - `layout-engine/` — Graph layout calculation engine.
      - `adapters/` — XYFlow integration adapters.
      - `core/` — Layout engine core execution runner.
      - `strategies/` — Hierarchical and base layout generation strategies.
  - `pages/` — Top-level page views (Dashboard, Login, ProjectShell, ElectricalProject, ElementalSketch, ShareViewer).
  - `store/` — Zustand global state stores (`canvasStore.ts`, `circuitStore.ts`).
  - `tests/` — Vitest test suites and test setup files.
  - `themes/` — Color theme definitions and design token mappings.
  - `types/` — TypeScript interface definitions for canvas, semantics, validation, and catalog.
  - `utils/` — Utility functions for project export, sharing, layout calculation, and validation.

---

## b. Component Inventory

| Component Name | Path | Size (LOC) | What It Renders | Store Slices Read |
| :--- | :--- | :--- | :--- | :--- |
| `CircuitCanvas` | `src/components/canvas/CircuitCanvas.tsx` | ~70 | React Flow electrical circuit canvas with Wokwi nodes & wire edges | `useCircuitStore` (nodes, edges, change handlers), `useCanvasStore` (`currentTheme`) |
| `DiagramCanvas` | `src/components/canvas/DiagramCanvas.tsx` | ~450 | Main architecture diagram canvas with custom nodes, alignment guides, freehand strokes, and grid | `useCanvasStore` (`nodes`, `edges`, `freehandStrokes`, `currentTheme`, `canvasMode`, etc.) |
| `PropertiesPanel` | `src/components/panels/PropertiesPanel.tsx` | ~70 | Sidebar property inspector for selected node attributes and parameters | `useCanvasStore` (selected nodes, node update actions) |
| `ExportModal` | `src/components/modals/ExportModal.tsx` | ~180 | Multi-format export dialog (SVG, PNG, PDF, JSON) with tabbed options | `useCanvasStore` (`isExportModalOpen`, `projectName`) |
| `TitleBar` | `src/components/shell/TitleBar.tsx` | ~300 | Custom desktop window title bar with window controls, menu actions, and project status | `useCanvasStore` (`projectName`, `isDirty`, `projectType`) |
| `SplashScreen` | `src/components/shell/SplashScreen.tsx` | ~110 | Brand loading splash animation overlay on initial launch | Local component state / props |
| `Login` | `src/pages/Login.tsx` | ~50 | Placeholder login screen with brand logo and Get Started button | None (receives `onAuthenticated` prop) |

---

## c. Styling Inventory

- **Raw Hex Colors**: Widely used across components and theme definitions (e.g., `#0D0F12`, `#161920`, `#1E222B`, `#2A2F3D`, `#6366F1`, `#4F46E5`, `#10B981`, `#F59E0B`, `#EF4444`, `#3B82F6`, `#FFFFFF`, `#111827`, `#DDE1E5`, `#F1F3F5`).
- **Raw Pixel Values**: Used extensively for dimensions, positioning, blur filters, and SVG attributes (e.g., `w-[500px]`, `h-[500px]`, `blur-[120px]`, `width="2.6"`, `height="800"`).
- **`backdrop-filter` Declarations**: Found in `src/components/canvas/CircuitCanvas.tsx` (`backdrop-blur-md`), `src/components/modals/ExportModal.tsx` (`backdrop-blur-sm`), `src/pages/Login.tsx` (`blur-[120px]`), and CSS utility classes.
- **`box-shadow` Declarations**: Found in component styles and Tailwind classes (`shadow-2xl`, `shadow-lg`, and inline `box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2)` in `src/index.css`).
- **`font-family` Declarations**: Configured via CSS variables (`--font-mono`, `--font-sans`, `--font-sora`) and font utility classes (`font-sora`, `font-inter`, `font-mono`).
- **Distinct Color Values in Use**:
  - Neutrals & Backgrounds: `#0D0F12`, `#161920`, `#1E222B`, `#2A2F3D`, `#F8F9FA`, `#9CA3AF`, `#6B7280`, `#FFFFFF`, `#111827`, `#DDE1E5`, `#F1F3F5`, `#0A0B0F`, `#12141A`, `#0D0F14`, `#F5F4F0`, `#F8F7F4`, `#252728`, `#292c2d`, `#3c4042`, `#706f6f`, `#9d9d9c`, `#999`, `#ccc`, `#bbb`, `#888`, `#eee`.
  - Accents & Highlights: `#6366F1`, `#4F46E5`, `#4338CA`, `#3B82F6`, `#2563EB`, `#7EB8F7`, `#B48EF7`, `#6EDBB4`, `#F7A97E`, `#F78EBF`, `#ff8080`, `#80ff80`, `#ffff80`, `#abcdeb`, `#123456`, `#4d90fe`.
  - Status & Alerts: `#10B981`, `#059669`, `#F59E0B`, `#D97706`, `#EF4444`, `#DC2626`.
  - Circuit / Hardware Colors: `#18181B`, `#777`, `#444`, `#555`, `#a2a2a2`, `#bd1e34`, `#333`, `#c6c6c6`, `#565656`, `#2b6b99`, `#9b9b9b`, `#960000`, `#1b7e84`, `#eeb`.
  - Opacity Layers: `rgba(255, 255, 255, 0.04)`, `rgba(0, 0, 0, 0.06)`, `rgba(0, 0, 0, 0.2)`, `rgba(0, 0, 0, 0.4)`.

---

## d. Zustand Store Map

1. `canvasStore.ts` (`useCanvasStore`):
   - **Document Model State**: `nodes`, `edges`, `freehandStrokes`, `projectName`, `projectPath`, `projectType`, `projectMetadata`, `isDirty`, `customTemplates`.
   - **UI State**: `isExportModalOpen`, `isShareModalOpen`, `isPresentationSetupOpen`, `isThemePickerOpen`, `isPanelOpen`, `isShapeLibraryOpen`, `isArchitectureCatalogOpen`, `isMinimapOpen`, `isSearchOpen`, `isCommandPaletteOpen`, `isHelpModalOpen`, `isAppReady`, `currentTheme`, `toasts`, `zoomLevel`, `gridStyle`, `alignmentGuides`.
   - **Tool State**: `canvasMode`, `currentTool`, `shapeStyle`, `penColor`, `penWidth`, `pendingCatalogItemId`, `pendingNodeType`, `pendingNodeTitle`, `pendingNodeSemantic`, `trackedNodeId`, `expandedNodeId`, `pulsingNodeId`, `clipboard`, `past`, `future`, `animationsEnabled`.
   - **Coupling Hotspots**: A single monolithic store file (~800+ lines) combining document state, UI flags, modal toggles, and drawing tools. Updates to minor UI flags (e.g., modal visibility) trigger re-renders across consumers subscribed to store hooks.
2. `circuitStore.ts` (`useCircuitStore`):
   - Isolated store for electrical domain (`nodes`, `edges`, `isDirty`, actions).

---

## e. Dependency Audit (`package.json`)

| Package Name | Version | Status | Evidence / Notes |
| :--- | :--- | :--- | :--- |
| `@clerk/clerk-react` | `^5.61.8` | Unused | Mentioned in README/docs, but no active provider or auth gating in code. |
| `@tauri-apps/api` | `^2` | Used | Required for Tauri desktop window and API integration. |
| `@tauri-apps/plugin-dialog` | `^2.7.1` | Used | Used in `useFileIO.ts` and `useExport.ts` for file dialogs. |
| `@tauri-apps/plugin-fs` | `^2.5.1` | Used | Used in `useFileIO.ts` and `useExport.ts` for project reading/writing. |
| `@tauri-apps/plugin-opener` | `^2` | Used | Tauri opener plugin. |
| `@tauri-apps/plugin-process` | `^2.3.1` | Used | Tauri process plugin. |
| `@tauri-apps/plugin-updater` | `^2.10.1` | Used | Used in `useUpdater.ts`. |
| `@wokwi/elements` | `^1.9.2` | Misplaced / Isolated | Used only in `CircuitCanvas.tsx` and electrical nodes (`src/components/nodes/circuit/`). Isolated legacy capability. |
| `@xyflow/react` | `^12.11.0` | Used | Core diagramming and flow canvas engine. |
| `html-to-image` | `^1.11.13` | Used | Used in `exportUtils.ts` for PNG and SVG rendering. |
| `jspdf` | `^4.2.1` | Used | Used in `exportUtils.ts` for PDF document generation. |
| `lucide-react` | `^1.17.0` | Used | UI icon set across components. |
| `qrcode` | `^1.5.4` | Used | Used in `shareUtils.ts` for QR code generation. |
| `react` / `react-dom` | `^19.1.0` | Used | React core libraries. |
| `vitest` | `^5.0.0` | Misplaced | Located in `"dependencies"` instead of `"devDependencies"` in `package.json`. |
| `zustand` | `^5.0.14` | Used | State management libraries. |

---

## f. Export Pipeline Map

- **PNG Export**:
  - *Entry Point*: `handlePNGExport` in `src/hooks/useExport.ts`
  - *Dependencies*: `html-to-image` (`toPng`), `@tauri-apps/plugin-dialog`, `@tauri-apps/plugin-fs`
  - *Data Read*: Targets `.react-flow__viewport` DOM element, reads node/edge elements, computes pixel ratio (2x), applies dark background (`#1C1E26`), encodes to PNG binary.
- **SVG Export**:
  - *Entry Point*: `exportAsSVG` in `src/hooks/useExport.ts`
  - *Dependencies*: `html-to-image` (`toSvg`), `@tauri-apps/plugin-dialog`, `@tauri-apps/plugin-fs`
  - *Data Read*: Targets `.react-flow` element, filters out controls/minimap, decodes SVG data URL to string, verifies XML format (`<`), encodes via `TextEncoder`.
- **PDF Export**:
  - *Entry Point*: `handlePDFExport` in `src/hooks/useExport.ts`
  - *Dependencies*: `jspdf`, `html-to-image` (`toPng`), `@tauri-apps/plugin-dialog`, `@tauri-apps/plugin-fs`
  - *Data Read*: Captures viewport PNG via `toPng`, computes bounding client rect dimensions, initializes `jsPDF` with dynamic dimensions (`[w, h]`), embeds image.
- **JSON Project Export / Save**:
  - *Entry Point*: `exportAsJSON` / `saveProject` in `src/hooks/useFileIO.ts` & `src/hooks/useExport.ts`
  - *Dependencies*: `@tauri-apps/plugin-dialog`, `@tauri-apps/plugin-fs`, `useCanvasStore`
  - *Data Read*: Reads `useCanvasStore.getState()` (`projectName`, `projectType`, `nodes`, `edges`, `freehandStrokes`, `shapeStyle`, `metadata`, version `1.2`), serializes via `JSON.stringify`.
- **QR / Share**:
  - *Entry Point*: `ShareModal.tsx` / `src/utils/shareUtils.ts`
  - *Dependencies*: `qrcode`
  - *Data Read*: Encodes project share payload into QR code data URL.

---

## g. Auth Flow Map (Clerk)

- **Clerk Integration Status**: `@clerk/clerk-react` is listed in dependencies and mentioned in documentation as an auth gate for file operations. However, examination of `src/main.tsx`, `src/App.tsx`, and `src/pages/Login.tsx` shows **no active ClerkProvider or Clerk authentication hooks**.
- **User Action Blocking**: Clerk does **not** block any user actions in practice. `Login.tsx` is a local component with a dummy button calling `onAuthenticated()`, and file save/export operations (`useFileIO.ts`) interact directly with the local Tauri filesystem plugins without authentication checks or token requirements.

---

## h. Test Coverage

- **Tested Components & Modules**:
  - Architecture catalog loading, lookup by ID, category filtering, tag search, semantic metadata generation, and serialization (`src/tests/catalog.test.ts`).
  - Semantic model migration (`1.0` to `1.1`), validation rules, dangling edge detection, and custom technology metadata (`src/tests/semantic.test.ts`).
  - Architecture model migration and default v2.0 schema generation (`src/tests/architectureModel.test.ts`).
- **UnTested**:
  - React UI components, custom node renderers, Zustand stores (`canvasStore`, `circuitStore`), export utilities (PNG, SVG, PDF), file I/O hooks, presentation mode, freehand sketching canvas, and Tauri desktop integration layer.

---

## i. Top 10 Risks Ranked for a Re-Architecture

1. **Monolithic Zustand Store (`canvasStore.ts`)**: High severity. Combines document model, UI state, modal visibility flags, and drawing tools into one file, causing unnecessary cascading re-renders. *Mitigation*: Split state into domain-driven Zustand slices (document model, UI state, tool state).
2. **Scattered Styling & Ad-hoc Hex/Px Values**: Moderate severity. UI styling relies on scattered raw hex codes and pixel dimensions rather than centralized design tokens. *Mitigation*: Enforce strict CSS design token variables and Tailwind utility mappings.
3. **Unintegrated Dependencies (`@clerk/clerk-react`, `@wokwi/elements`)**: Moderate severity. Unused packages inflate bundle size and create dead code paths. *Mitigation*: Remove unused `@clerk` package and isolate or deprecate legacy electrical simulation code.
4. **Misplaced Dependencies (`vitest` in dependencies)**: Low-moderate severity. `vitest` is placed in production dependencies instead of devDependencies. *Mitigation*: Move `vitest` to `devDependencies`.
5. **Version Mismatch Across Manifests**: Low severity. `package.json` (`1.0.0`), `Cargo.toml` (`1.5.0`), and release workflow tags (`v1.1.0`) are out of sync. *Mitigation*: Synchronize version numbers across package.json, Cargo.toml, and release manifests.
6. **Incomplete Error Boundaries on File I/O & Export**: Moderate severity. Unhandled exceptions during file reading/writing or canvas export could crash operations. *Mitigation*: Wrap file I/O and export utilities in robust try/catch error boundaries with user toast feedback.
7. **Tight Coupling between UI Modals and Global Store**: Moderate severity. Modal open/close flags pollute core business logic state in the global store. *Mitigation*: Localize modal state or manage modal toggles in a dedicated UI slice.
8. **Lack of Component-Level Unit & Integration Tests**: High severity. Absence of UI/component tests increases regression risk during refactoring. *Mitigation*: Introduce React Testing Library tests for canvas components and store hooks.
9. **Hardcoded Export Background Colors & Scaling**: Low-moderate severity. Hardcoded background colors in export utils can cause visual discrepancies across themes. *Mitigation*: Dynamically inherit active theme background colors during canvas-to-image rendering.
10. **Mixed Domain Logic in Page Views**: Moderate severity. Page components directly handle multi-domain concerns without clear architectural boundaries. *Mitigation*: Establish strict domain boundaries separating architecture design from electrical simulation.

---

## j. Assumptions You Could Not Verify

- Whether hardware signing keys (`TAURI_SIGNING_PRIVATE_KEY`) are correctly configured in GitHub Actions secrets for Tauri release signing.
- Whether native mobile builds (Android APK / iOS IPA) successfully compile under CI runner environments without local NDK/Xcode test execution.

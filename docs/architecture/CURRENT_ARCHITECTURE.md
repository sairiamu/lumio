# Lumio — Current Architecture

This document outlines the current technical architecture of Lumio, detailing frontend frameworks, native desktop integration, state management, semantic modeling, validation, and electrical mode scaffolding.

---

## 1. Technology Stack

- **Framework & Build**: React 18, Vite, TypeScript, Tailwind CSS v4 (`index.css`).
- **Graph & Diagramming**: `@xyflow/react` (React Flow v12) for node-based canvas rendering.
- **State Management**: Zustand (`zustand`) with `persist` and `createJSONStorage` middleware (`localStorage`).
- **Desktop Shell**: Tauri v2 (`src-tauri/`) providing native OS window controls, file system integration (`@tauri-apps/plugin-fs`), and dialogs.
- **Electrical Components**: `@wokwi/elements` web components wrapped as custom React nodes for circuit design.

---

## 2. Core Architectural Subsystems

### A. Presentation & Routing Shell
Lumio boots into [App.tsx](file:///C:/dev/lumio/src/App.tsx), which checks the project type (`elemental-sketch` or `electrical`) via [canvasStore.ts](file:///C:/dev/lumio/src/store/canvasStore.ts). The desktop shell ([TitleBar.tsx](file:///C:/dev/lumio/src/components/shell/TitleBar.tsx), [StatusBar.tsx](file:///C:/dev/lumio/src/components/shell/StatusBar.tsx)) integrates with Tauri window management and provides command palette access ([CommandPalette.tsx](file:///C:/dev/lumio/src/components/modals/CommandPalette.tsx)).

### B. Dual Canvas Architecture
1. **Diagram Canvas** ([DiagramCanvas.tsx](file:///C:/dev/lumio/src/components/canvas/DiagramCanvas.tsx)): Powered by `@xyflow/react`, rendering architecture nodes ([CardNode.tsx](file:///C:/dev/lumio/src/components/nodes/CardNode.tsx), [BaseNode.tsx](file:///C:/dev/lumio/src/components/nodes/BaseNode.tsx)), custom edges ([CustomEdge.tsx](file:///C:/dev/lumio/src/components/canvas/CustomEdge.tsx)), and an overlaid HTML5 canvas ([FreehandCanvas.tsx](file:///C:/dev/lumio/src/components/canvas/FreehandCanvas.tsx)) for freehand annotations.
2. **Electrical Canvas** ([CircuitCanvas.tsx](file:///C:/dev/lumio/src/components/canvas/CircuitCanvas.tsx)): Separate `@xyflow/react` instance managing electrical projects, rendering `@wokwi/elements` components (Arduino Uno, LEDs, resistors, breadboards) and circuit wires ([WireEdge.tsx](file:///C:/dev/lumio/src/components/canvas/WireEdge.tsx)).

### C. Semantic Architecture & Validation Engine
- **Semantic Model** ([semantic.ts](file:///C:/dev/lumio/src/types/semantic.ts)): Every architecture node carries categorical metadata (`SemanticCategory`, `SemanticMetadata`), separating structural architecture identity from visual styling.
- **Validation Engine** ([validationEngine.ts](file:///C:/dev/lumio/src/utils/validationEngine.ts)): A headless validation engine that executes rules defined in [coreRules.ts](file:///C:/dev/lumio/src/utils/rules/coreRules.ts) and [deterministicRules.ts](file:///C:/dev/lumio/src/utils/rules/deterministicRules.ts). It inspects nodes and edges to detect missing semantic types, orphaned resources, and broken relationships, rendering results in [ArchitectureValidationPanel.tsx](file:///C:/dev/lumio/src/components/panels/ArchitectureValidationPanel.tsx).

### D. Persistence & Export
- **File I/O** ([useFileIO.ts](file:///C:/dev/lumio/src/hooks/useFileIO.ts)): Saves and loads project state as `.lumio.json` files via Tauri file system plugins.
- **Export Capabilities** ([exportUtils.ts](file:///C:/dev/lumio/src/utils/exportUtils.ts), [ExportModal.tsx](file:///C:/dev/lumio/src/components/modals/ExportModal.tsx)): Exports canvas diagrams to SVG, self-contained HTML files, and project JSON archives.

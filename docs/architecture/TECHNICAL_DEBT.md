# Lumio — Technical Debt & Architectural Findings

This document outlines technical debt, architectural coupling, oversized components, duplicated functionality, and discrepancies between documentation and actual implementation across the repository.

---

## 1. Major Findings by Category

### A. Confirmed Implementation
- **React Flow Diagramming**: Fully functional diagram canvas ([DiagramCanvas.tsx](file:///C:/dev/lumio/src/components/canvas/DiagramCanvas.tsx)) with custom nodes, edges, grouping, and freehand overlay.
- **Semantic Metadata Layer**: Fully implemented semantic types ([semantic.ts](file:///C:/dev/lumio/src/types/semantic.ts)) and catalog registry ([catalogRegistry.ts](file:///C:/dev/lumio/src/data/catalogRegistry.ts)).
- **Headless Validation Engine**: Operational architecture validation engine ([validationEngine.ts](file:///C:/dev/lumio/src/utils/validationEngine.ts)) executing deterministic rules ([deterministicRules.ts](file:///C:/dev/lumio/src/utils/rules/deterministicRules.ts)).
- **Tauri Desktop Shell**: Native desktop integration supporting file I/O, dialogs, and window controls.
- **Electrical Component Wrapping**: `@wokwi/elements` web components successfully integrated into React nodes ([BaseCircuitNode.tsx](file:///C:/dev/lumio/src/components/nodes/circuit/BaseCircuitNode.tsx)).

### B. Partially Implemented Functionality
- **Electrical Mode**: Routing and component placement (`electrical` project type in [Dashboard.tsx](file:///C:/dev/lumio/src/pages/Dashboard.tsx) and [ElectricalProject.tsx](file:///C:/dev/lumio/src/pages/ElectricalProject.tsx)) are in place, but wiring and circuit interactivity are limited to basic edge creation without netlist analysis.
- **Dual Store Architecture**: Separate Zustand stores ([canvasStore.ts](file:///C:/dev/lumio/src/store/canvasStore.ts) and [circuitStore.ts](file:///C:/dev/lumio/src/store/circuitStore.ts)) manage diagrams and circuits independently, leading to duplicated store initialization and persistence logic.

### C. Documentation-Only Functionality
- **Real-Time Simulation (`avr8js`)**: Described in `context/V2/07-ARDUINO-SIMULATION-ENGINE.md`, but no execution loop or CPU emulation exists in the codebase.
- **Offline Compilation (`arduino-cli`)**: Described in `context/V2/08-ARDUINO-OFFLINE-COMPILE.md` with required Tauri sidecar configuration, but neither `tauri-plugin-shell` nor the Rust compiler command has been implemented in [lib.rs](file:///C:/dev/lumio/src-tauri/src/lib.rs) or [tauri.conf.json](file:///C:/dev/lumio/src-tauri/tauri.conf.json).

### D. Missing Functionality (Product Direction Gaps)
- **Cloud Architecture Modeling**: Limited predefined catalog templates for enterprise cloud components (AWS, Azure, GCP, Kubernetes, service mesh).
- **System Simulation**: Lack of distributed system failure simulation, latency modeling, or traffic load analysis.
- **Advanced Documentation & Export**: Missing architecture report generation, OpenAPI/asyncAPI export, and automated sequence diagram generation.

---

## 2. Architectural Coupling & Oversized Components

- **God Store**: [canvasStore.ts](file:///C:/dev/lumio/src/store/canvasStore.ts) (~30KB) handles nodes, edges, freehand strokes, zoom, selection, template modal state, theme state, and project metadata in a single monolithic store.
- **Large Data Files**: [templates.ts](file:///C:/dev/lumio/src/data/templates.ts) (~44.5KB) embeds massive static diagram templates directly in source code instead of lazy-loading or externalizing them.
- **Complex UI Modals & Panels**: [HelpModal.tsx](file:///C:/dev/lumio/src/components/modals/HelpModal.tsx) (~23.9KB) and [CardNode.tsx](file:///C:/dev/lumio/src/components/nodes/CardNode.tsx) (~21.8KB) are monolithic components handling excessive internal state and rendering logic.

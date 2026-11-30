# Lumio Repository Project Map

This document maps the architectural structure, modules, components, stores, and utilities of the Lumio repository (`https://github.com/sairiamu/lumio`).

---

## 1. Directory Structure

```text
C:/dev/lumio/
├── .github/workflows/         # CI/CD and release pipelines (pr-check.yml, release.yml)
├── assets/                    # Project promotional imagery and screenshots
├── context/                   # Product and V2 specification docs (CODING_RULES.MD, V2 specs)
├── docs/                      # Architectural documentation and project maps
│   ├── agents/
│   │   └── PROJECT_MAP.md
│   └── architecture/
│       ├── CURRENT_ARCHITECTURE.md
│       ├── TECHNICAL_DEBT.md
│       ├── DEPENDENCY_MAP.md
│       └── MIGRATION_PLAN.md
├── public/                    # Static assets, favicon, logos
├── src/                       # Frontend application source code
│   ├── App.tsx                # Main entry routing (Splash, ProjectShell, V2 flow)
│   ├── main.tsx               # React DOM bootstrap
│   ├── index.css              # Tailwind CSS imports, themes, glassmorphism tokens
│   ├── components/            # UI components grouped by domain
│   │   ├── canvas/            # Diagram and electrical canvas rendering, edges, alignment
│   │   ├── modals/            # Command palette, export, templates, share, settings
│   │   ├── nodes/             # Custom XYFlow nodes (BaseNode, CardNode, UniversalNode, circuit nodes)
│   │   ├── panels/            # Properties, architecture catalog, validation, color picker
│   │   ├── presentation/      # Presentation mode pods and controls
│   │   ├── shell/             # TitleBar, StatusBar, SplashScreen, UpdateBanner
│   │   ├── toolbar/           # ToolBar, PenToolbar
│   │   └── ui/                # Toast notifications
│   ├── config/                # Layout and application configuration
│   ├── data/                  # Static architecture catalog, component library, templates
│   ├── hooks/                 # Custom React hooks (FileIO, export, shortcuts, themes)
│   ├── lib/                   # Layout engine and graph algorithms
│   ├── pages/                 # Top-level screen views (Dashboard, ElementalSketch, ElectricalProject)
│   ├── store/                 # Zustand state stores (canvasStore, circuitStore)
│   ├── tests/                 # Vitest test suites (catalog.test.ts, semantic.test.ts)
│   ├── themes/                # Theme definitions (dark/light professional)
│   ├── types/                 # TypeScript interfaces (catalog, semantic, policy, validation)
│   └── utils/                 # Export utils, layout utils, validation engine, validation rules
└── src-tauri/                 # Tauri native desktop shell (Rust)
    ├── Cargo.toml             # Rust dependencies
    ├── tauri.conf.json        # Tauri configuration and capabilities
    ├── src/                   # Rust backend entry points (lib.rs, main.rs)
    └── capabilities/          # Tauri permission scopes (default.json)
```

---

## 2. Core Modules & Component Mapping

### A. Core Shell & Routing
- [App.tsx](file:///C:/dev/lumio/src/App.tsx): Root component managing splash screen state and project type routing (`elemental-sketch` vs `electrical`).
- [Dashboard.tsx](file:///C:/dev/lumio/src/pages/Dashboard.tsx): Project management dashboard listing saved `.lumio.json` projects with Tauri file system integration.
- [ProjectShell.tsx](file:///C:/dev/lumio/src/pages/ProjectShell.tsx): Application frame hosting [TitleBar.tsx](file:///C:/dev/lumio/src/components/shell/TitleBar.tsx), [StatusBar.tsx](file:///C:/dev/lumio/src/components/shell/StatusBar.tsx), and command palette.
- [ElementalSketch.tsx](file:///C:/dev/lumio/src/pages/ElementalSketch.tsx): Main canvas workspace for system architecture diagramming.
- [ElectricalProject.tsx](file:///C:/dev/lumio/src/pages/ElectricalProject.tsx): Dedicated workspace for electrical circuit design (`@wokwi/elements`).

### B. Canvas & Rendering Layer
- [DiagramCanvas.tsx](file:///C:/dev/lumio/src/components/canvas/DiagramCanvas.tsx): `@xyflow/react` instance for architecture diagrams with custom node types and background grid.
- [CircuitCanvas.tsx](file:///C:/dev/lumio/src/components/canvas/CircuitCanvas.tsx): `@xyflow/react` instance for electrical circuits supporting `@wokwi/elements`.
- [CustomEdge.tsx](file:///C:/dev/lumio/src/components/canvas/CustomEdge.tsx) & [WireEdge.tsx](file:///C:/dev/lumio/src/components/canvas/WireEdge.tsx): Edge rendering components for architectural links and circuit wiring.
- [FreehandCanvas.tsx](file:///C:/dev/lumio/src/components/canvas/FreehandCanvas.tsx): HTML5 canvas overlay for freehand sketching and annotations.

### C. Node Library & Custom Nodes
- [BaseNode.tsx](file:///C:/dev/lumio/src/components/nodes/BaseNode.tsx) & [CardNode.tsx](file:///C:/dev/lumio/src/components/nodes/CardNode.tsx): Primary architecture nodes supporting semantic categorization and styling.
- [Circuit Nodes](file:///C:/dev/lumio/src/components/nodes/circuit/): Wrappers around `@wokwi/elements` ([ArduinoUnoNode.tsx](file:///C:/dev/lumio/src/components/nodes/circuit/ArduinoUnoNode.tsx), [LEDNode.tsx](file:///C:/dev/lumio/src/components/nodes/circuit/LEDNode.tsx), [ResistorNode.tsx](file:///C:/dev/lumio/src/components/nodes/circuit/ResistorNode.tsx), etc.) with dynamic pin extraction (`BaseCircuitNode.tsx`).

### D. Panels, Inspectors & Validation
- [ArchitectureCatalogPanel.tsx](file:///C:/dev/lumio/src/components/panels/ArchitectureCatalogPanel.tsx): Component browser for architecture building blocks.
- [ArchitectureValidationPanel.tsx](file:///C:/dev/lumio/src/components/panels/ArchitectureValidationPanel.tsx): UI interface displaying architecture validation findings.
- [validationEngine.ts](file:///C:/dev/lumio/src/utils/validationEngine.ts): Headless validation engine executing rules from [coreRules.ts](file:///C:/dev/lumio/src/utils/rules/coreRules.ts) and [deterministicRules.ts](file:///C:/dev/lumio/src/utils/rules/deterministicRules.ts).

### E. State Management
- [canvasStore.ts](file:///C:/dev/lumio/src/store/canvasStore.ts): Zustand store managing diagram nodes, edges, freehand strokes, view state, selection, and persistence.
- [circuitStore.ts](file:///C:/dev/lumio/src/store/circuitStore.ts): Zustand store managing electrical circuit nodes, wires, and dirty state.

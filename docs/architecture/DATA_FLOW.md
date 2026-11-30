# Data Flow

- **Purpose**: Describe the flow of data through state stores, validation engines, persistence layers, and export adapters.
- **Scope**: State management, Tauri filesystem interactions, and serialization pipelines.
- **Authoritative References**: [DOMAIN_MODEL.md](file:///C:/dev/lumio/docs/architecture/DOMAIN_MODEL.md), [EXPORT_FORMATS.md](file:///C:/dev/lumio/docs/exports/EXPORT_FORMATS.md).
- **Dependencies**: Zustand, Tauri file system plugin (`@tauri-apps/plugin-fs`).
- **Constraints**: Persistence operations must validate against the canonical `ArchitectureModel`.
- **Related Documents**: [SYSTEM_OVERVIEW.md](file:///C:/dev/lumio/docs/architecture/SYSTEM_OVERVIEW.md).

---

## Data Flow Lifecycle

1. **User Action**: UI interaction dispatches store actions in Zustand (`canvasStore`).
2. **State Mutation**: Nodes and edges update on the React Flow canvas.
3. **Validation**: Headless validation engine (`validationEngine.ts`) evaluates system rules.
4. **Persistence**: File I/O hooks serialize the canonical `ArchitectureModel` to `.lumio.json` via Tauri filesystem plugins.
5. **Export**: Export adapters serialize project data into SVG, HTML, or JSON.

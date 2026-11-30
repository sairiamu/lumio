# Export Formats

- **Purpose**: Define the supported export formats and serialization specifications in Lumio.
- **Scope**: Export adapters (`src/utils/exportUtils.ts`), JSON serialization, SVG rendering, and HTML exports.
- **Authoritative References**: [DATA_FLOW.md](file:///C:/dev/lumio/docs/architecture/DATA_FLOW.md), [DOMAIN_MODEL.md](file:///C:/dev/lumio/docs/architecture/DOMAIN_MODEL.md).
- **Dependencies**: React Flow export APIs, HTML-to-image.
- **Constraints**: Export modules must consume canonical project data without mutating store state.
- **Related Documents**: [SYSTEM_OVERVIEW.md](file:///C:/dev/lumio/docs/architecture/SYSTEM_OVERVIEW.md).

---

## Supported Export Targets

1. **SVG Export**: Vector graphic export preserving diagram layout and embedded freehand strokes.
2. **Self-Contained HTML**: Standalone single-file HTML report containing the visual representation and styles.
3. **Canonical JSON (`.lumio.json`)**: Versioned project file persistence conforming to `ArchitectureModel` schema version `2.0`.

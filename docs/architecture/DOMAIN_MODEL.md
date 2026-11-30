# Domain Model

- **Purpose**: Define the canonical data structures and semantic entities governing Lumio's architecture and simulation domains.
- **Scope**: `src/types/`, `src/domains/architecture/`.
- **AuthoritativeReferences**: [SYSTEM_OVERVIEW.md](file:///C:/dev/lumio/docs/architecture/SYSTEM_OVERVIEW.md), [types.ts](file:///C:/dev/lumio/src/domains/architecture/types.ts).
- **Dependencies**: `@xyflow/react` node and edge primitives.
- **Constraints**: Canonical `ArchitectureModel` version `2.0` must maintain backward compatibility with legacy project files via migration.
- **Related Documents**: [DATA_FLOW.md](file:///C:/dev/lumio/docs/architecture/DATA_FLOW.md).

---

## Canonical Model Entities

- **`ArchitectureModel`**: Versioned project structure encapsulating schema version, project metadata, nodes, edges, freehand strokes, cloud extensions, and simulation configuration.
- **`NodeSemantic`**: Categorical architectural identity (`SemanticCategory`, technology, version, environment, tags).
- **`EdgeRelationship`**: Semantic relationship descriptors (`depends_on`, `calls`, `reads_from`, etc.).

# Domain Guide

- **Purpose**: Provide a clear guide to Lumio's domain boundaries and inter-domain communication contracts.
- **Scope**: All domain modules under `src/domains/` and global state stores (`src/store/`).
- **Authoritative References**: [SYSTEM_OVERVIEW.md](file:///C:/dev/lumio/docs/architecture/SYSTEM_OVERVIEW.md), [DOMAIN_MODEL.md](file:///C:/dev/lumio/docs/architecture/DOMAIN_MODEL.md).
- **Dependencies**: Shared types (`src/types/`).
- **Constraints**: Domain modules must not import implementation details of other domains directly; use explicit interfaces.
- **Related Documents**: [DATA_FLOW.md](file:///C:/dev/lumio/docs/architecture/DATA_FLOW.md).

---

## Domain Boundaries

1. **Projects Domain**: Manages project metadata, recent files, templates, and storage state.
2. **Architecture Domain**: Owns the canonical system graph (`ArchitectureModel`), semantic types, and validation rules.
3. **Cloud Infrastructure Domain**: Manages cloud provider extensions and resource topologies.
4. **Simulation Domain**: Consumes architecture snapshots for traffic and latency analysis.
5. **Documentation & Exports Domains**: Handle serialization adapters and documentation generation.
6. **Electrical Domain**: Isolated legacy capability for `@wokwi/elements` circuit design.

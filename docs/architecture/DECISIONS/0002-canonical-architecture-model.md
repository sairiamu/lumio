# ADR 0002: Canonical Architecture Model & Migration

- **Purpose**: Record the decision to introduce a versioned `ArchitectureModel` (`2.0`) with automated migration support for legacy project files.
- **Scope**: Project persistence and serialization.
- **Authoritative References**: [DOMAIN_MODEL.md](file:///C:/dev/lumio/docs/architecture/DOMAIN_MODEL.md), [migration.ts](file:///C:/dev/lumio/src/domains/architecture/migration.ts).
- **Dependencies**: Zustand persistence middleware.
- **Constraints**: Must not break existing user `.lumio.json` project files.
- **Related Documents**: [DATA_FLOW.md](file:///C:/dev/lumio/docs/architecture/DATA_FLOW.md).

---

## Context & Decision

To support cloud infrastructure extensions and simulation configurations without breaking existing diagrams, we introduced versioned serialization via `ArchitectureModel` v2.0 accompanied by a robust migration parser.

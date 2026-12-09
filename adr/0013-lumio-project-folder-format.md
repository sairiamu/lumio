# ADR 0013: Lumio Project Folder Format

- **Status**: Accepted
- **Date**: 2026-12-09

## Context

The existing single JSON save combines architecture, canvas presentation, and volatile editor data. It also drops `simulationConfig` and `cloudExtensions` from exported JSON. Native projects need a durable, inspectable folder representation that keeps engineering meaning independent from presentation.

## Decision

Use a `<name>.lumio/` directory with `lumio.json`, `design.json`, `layout.json`, and `about.md`. Create optional `specs/`, `docs/`, and `assets/` directories only when first used. The manifest is format `lumio-project`, version `1.0`, with an immutable UUID v4 project ID and file references. Design schema `3.0` owns components, connections, metadata, provider extensions, and simulation configuration. Layout schema `1.0` owns geometry and presentation. No volatile editor state is serialized. Unknown fields survive split/join. Legacy conversion uses the existing `migrateArchitectureModel` function.

No validation dependency is added: the repository has no schema validation library, and focused pure TypeScript validators provide typed errors without increasing runtime dependencies.

## NodeData field classification

| Field | File | Reason |
|---|---|---|
| `title`, `parameters`, `description`, `content`, `cardMode`, `shapeType`, `label`, `shapeLibraryIcon`, `collapsed`, `groupSchemaVersion`, `layoutLocked`, `semantic`, `catalogId`, unknown extras | Design | Engineering/domain meaning; unknown fields default to design. |
| `clayColor`, `strokeColor`, `strokeWidth`, `strokeStyle`, `fontSize`, `fontWeight`, `textColor`, `showFrame`, `cardHeaderColor`, `fontFamily`, `textAlign`, `groupFill`, `groupStroke`, `groupOpacity`, `opacity`, `clayColorOverride` | Layout | Visual appearance. |
| `viewMode`, `expandedWidth`, `expandedHeight` | Layout | Ambiguous: can reflect content presentation, but are currently canvas display controls; preserve exactly as layout. |

Node `id`, `type`, `parentId`, `extent`, `zIndex`, `origin`, and other unknown node properties remain in design. `position`, `width`, `height`, and `style` are layout. React Flow `selected`, `dragging`, `resizing`, `measured`, `internals`, and `positionAbsolute` are transient and omitted.

## EdgeData field classification

| Field | File | Reason |
|---|---|---|
| `label`, `semantic`, unknown extras | Design | Relationship meaning; unknown fields default to design. |
| `strokeColor`, `strokeWidth`, `strokeStyle`, `animated`, `lineEnd`, `lineStart`, `pathType`, `animationType`, `animationSpeed`, `animationColor`, `layoutRoute` | Layout | Edge rendering and routing presentation. |

Edge `id`, `source`, `target`, `type`, `label` and other unknown edge properties remain in design. `sourceHandle` and `targetHandle` are layout because they select visual connection anchors. React Flow selection is transient.

## Consequences

- Moving a node changes only its layout entry.
- Orphan layout entries are ignored with warnings; missing node layout uses a stable ID-derived position with a warning.
- Simulation and cloud extension state remain in the design document.
- The current legacy single-file save path is not changed by this domain-only decision; file I/O integration is a follow-up.

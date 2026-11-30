# Lumio — Modular Engineering Architecture

This document establishes the modular engineering architecture for Lumio, defining clear domain boundaries, layer hierarchy, the canonical `ArchitectureModel`, and migration rules for system design and simulation.

---

## 1. Target Layers

1. **App**: Root entry points ([App.tsx](file:///C:/dev/lumio/src/App.tsx)), routing shells ([ProjectShell.tsx](file:///C:/dev/lumio/src/pages/ProjectShell.tsx)), and top-level views ([Dashboard.tsx](file:///C:/dev/lumio/src/pages/Dashboard.tsx), [ElementalSketch.tsx](file:///C:/dev/lumio/src/pages/ElementalSketch.tsx)).
2. **Design System**: Tokens (`src/index.css`), themes (`src/themes/themes.ts`), and standardized workbench primitives.
3. **Shared**: Common TypeScript definitions (`src/types/`), helper utilities, and constants.
4. **Domains**: Modular business logic domains with strict boundaries:
   - `projects`: Project management, recent files, metadata.
   - `architecture`: Canonical system graph (`ArchitectureModel`), nodes, edges, semantic metadata, validation.
   - `cloud`: Cloud infrastructure extensions and resource metadata.
   - `simulation`: Execution snapshots, traffic/latency simulation.
   - `documentation`: Markdown summaries and artifact generators.
   - `export`: Serialization adapters (SVG, HTML, JSON, code export).
   - `electrical`: Isolated legacy circuit simulation domain (`@wokwi/elements`).
5. **Infrastructure**: Filesystem persistence, Tauri plugin integrations (`useFileIO.ts`, `useExport.ts`).

---

## 2. Canonical Architecture Model & Versioned Migration

To support backward compatibility with existing `.lumio.json` files while enabling advanced architecture modeling and simulation, Lumio introduces versioned serialization via `ArchitectureModel`:

- **Schema Version (`2.0`)**: Standardized structure encapsulating version, project metadata, canonical nodes/edges, freehand annotations, cloud extensions, and simulation configuration.
- **Migration Engine**: Legacy files (`1.0` / `1.1`) are automatically upgraded to `2.0` via `migrateArchitectureModel()`, preserving all user data and visual states without breaking existing project files.

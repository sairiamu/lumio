# Lumio Agent Navigation & Rules

- **Purpose**: Primary navigation guide and governance document for AI coding agents in the Lumio repository.
- **Scope**: Entire repository (`src/`, `src-tauri/`, `docs/`, `context/`, `adr/`).
- **Product Direction**: Desktop-first (Windows, macOS, Linux) professional system-design and system-simulation tool for cloud architects. Local-first, offline-capable, zero auth/mobile.

---

## 🛠️ Build & Verification Commands
- `npm run dev` — Start Vite development server
- `npm run build` — Typecheck and build production bundle (`tsc && vite build`)
- `npm run test` — Run test suite via Vitest (`vitest run`)
- `npm run lint` — Run ESLint code checks (`eslint src/ --max-warnings 0`)
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`)
- `npm run tauri` — Run Tauri CLI commands

---

## 📂 Planned Directory Architecture
- `src/app/` — Application shell, routing, root providers, and initialization.
- `src/design/` — Design tokens, themes ("Blueprint" / "Vellum"), and core primitives.
- `src/domain/` — Pure TypeScript domain models and validation rules (Zero React/Tauri/Zustand imports).
- `src/features/` — Feature modules:
  - `canvas/` — Diagram canvas rendering and interaction layers.
  - `catalog/` — Architecture component catalog and provider registry.
  - `inspector/` — Properties panel and node inspector.
  - `simulation/` — Cloud system simulation engine.
  - `export/` — Folder bundle export pipeline (manifest, json, md, diagrams).
  - `project/` — Project lifecycle, file I/O, and templates.
- `src/platform/` — Tauri v2 desktop platform adapters and filesystem integration.
- `src/shared/` — Shared utility functions and common types.

---

## 🛑 Hard "Never" Rules (Zero Tolerance)
1. **No raw color, box-shadow, or gradient literals** outside `src/design/`.
2. **No `backdrop-filter` or `backdrop-blur` effects**.
3. **No orange as text color**; text on orange fills must use ink (`#0D0F12` / `#111827`).
4. **No domain imports of React, Tauri, or Zustand** in `src/domain/`.
5. **No new npm dependencies** without a corresponding Architecture Decision Record (ADR).
6. **No hand-edits** to generated token files.
7. **No mobile or authentication code** (Lumio is desktop-only and local-first).

---

## 🎨 Visual Identity & Palette
- **Palette**: Orange, white, and GitHub blue.
- **Surfaces**: Skeuomorphic surfaces with consistent rounded corners.
- **Themes**: Dark **"Blueprint"** (default) and light **"Vellum"** (secondary).

---

## 📖 Context & Reference Pointers
Consult the following files in `context/` and `adr/` on demand:
- [Project Overview](context/project-overview.md)
- [Tech Stack](context/tech-stack.md)
- [Coding Rules](context/coding-rules.md)
- [Design System & V2 Rules](context/design-system.md)
- [Domain Model Specification](context/domain-model.md)
- [Simulation Engine](context/simulation.md)
- [Export Format](context/export-format.md)
- [Architectural Decision Records](adr/)

# Project Map

- **Purpose**: Map out the physical directory structure and key module paths across the Lumio repository.
- **Scope**: All source code, configuration files, and documentation directories.
- **Authoritative References**: [AGENTS.md](file:///C:/dev/lumio/AGENTS.md), [SYSTEM_OVERVIEW.md](file:///C:/dev/lumio/docs/architecture/SYSTEM_OVERVIEW.md).
- **Dependencies**: None.
- **Constraints**: Never invent repository paths; always verify file existence.
- **Related Documents**: [DOMAIN_GUIDE.md](file:///C:/dev/lumio/docs/agents/DOMAIN_GUIDE.md).

---

## Directory & Module Hierarchy

- `src/`: Frontend React + Vite source code.
  - `components/`: UI components (canvas, modals, nodes, panels, presentation, shell, toolbar).
  - `domains/`: Modular domain logic (architecture, etc.).
  - `hooks/`: Custom React hooks.
  - `store/`: Zustand state stores.
  - `types/`: Canonical TypeScript interfaces.
  - `utils/`: Validation engines, export utilities.
- `src-tauri/`: Tauri v2 Rust backend and native capabilities.
- `docs/`: Structured architecture, design system, agent guidance, and export specs.

# System Overview

- **Purpose**: Provide a high-level architectural overview of Lumio as a professional System Design & Simulation Studio.
- **Scope**: Entire desktop and frontend application architecture.
- **Authoritative References**: [AGENTS.md](file:///C:/dev/lumio/AGENTS.md), [DOMAIN_MODEL.md](file:///C:/dev/lumio/docs/architecture/DOMAIN_MODEL.md).
- **Dependencies**: React, Vite, Tauri v2, `@xyflow/react`, Zustand.
- **Constraints**: Desktop-first architecture maintaining Tauri capability scopes and offline file persistence.
- **Related Documents**: [DATA_FLOW.md](file:///C:/dev/lumio/docs/architecture/DATA_FLOW.md), [EXPORT_FORMATS.md](file:///C:/dev/lumio/docs/exports/EXPORT_FORMATS.md).

---

## Architecture Summary

Lumio is structured into 5 target layers (*App*, *Design System*, *Shared*, *Domains*, *Infrastructure*) ensuring separation of concerns, robust type safety, and clean testability. The application supports diagram modeling, architecture validation, and versioned persistence.

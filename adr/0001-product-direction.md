# ADR 0001: Product Direction — Professional System-Design & Simulation Tool

- **Status**: Accepted
- **Date**: 2025-02-25
- **Context**: Lumio was initially conceived as a glassmorphism-inspired sketching and visual communication tool for general presentations. However, market and user needs demand a rigorous, professional system-design and system-simulation tool for cloud architects. Furthermore, desktop-first execution with local-first persistence and AI-readable export bundles provides superior utility over web-first cloud tools with login gates.
- **Decision**: 
  - Pivot Lumio from a generic glassmorphism sketching tool into a professional system-design and system-simulation workbench for cloud architects.
  - Target **Desktop-only** platforms (Windows, macOS, Linux) via Tauri v2.
  - Adopt a **Local-first** architecture with zero accounts, zero authentication, and complete offline capability.
  - Structure exports as human- and AI-readable folder bundles (`manifest.json`, `system.json`, `ARCHITECTURE.md`, `components/`, `diagrams/`, `simulations/`, `adr/`).
- **Alternatives Considered**:
  - *Alternative 1*: Remain a generic visual sketching and presentation app with glassmorphism effects. (Rejected due to lack of professional cloud engineering utility and domain depth).
  - *Alternative 2*: Build a web-first SaaS with Clerk cloud authentication. (Rejected in favor of secure, offline, local-first desktop workflows for enterprise architects).
- **Consequences**:
  - Removal of dormant authentication code (`@clerk/clerk-react`) and mobile targets.
  - Shift toward typed system models where visual diagrams are projections of underlying architecture state.
  - Implementation of robust local file I/O and bundle export capabilities.

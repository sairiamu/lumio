# ADR 0004: Scope Cut & Realignment — Removal of IoT, Arduino, Presentation, and Auth

- **Status**: Accepted
- **Date**: 2025-02-27
- **Context**: Lumio was initially conceived with a broad scope encompassing electrical Arduino circuit simulation (`@wokwi/elements`), presentation mode, share/QR functionality, placeholder login screens, and educator/sketching framing. To crystallize the product vision as a professional, local-first **AI Engineering Workbench for System Design and Cloud Architecture**, all non-core features and IoT/electrical modules must be permanently purged.
- **Decision**:
  - **Remove Electrical / Arduino / IoT**: Purge all circuit canvas components (`CircuitCanvas.tsx`, `WireEdge.tsx`, `src/components/nodes/circuit/*`), electrical project state (`circuitStore.ts`, `ElectricalProject.tsx`), and the `@wokwi/elements` dependency.
  - **Remove Presentation & Share Features**: Purge presentation mode (`src/components/presentation/*`, navigation pods, setup modal), share functionality (`ShareModal.tsx`, `ShareViewer.tsx`, `shareUtils.ts`), and the `qrcode` dependency.
  - **Remove Auth Gate**: Purge the placeholder `Login.tsx` page, as Lumio is desktop-first and local-first with zero auth/mobile.
  - **Palette & Visuals Alignment**: Realign palette to orange, white, and GitHub blue (replaces yellow/blue/white), with dark mode as default (`Blueprint`).
- **Consequences**:
  - A focused, high-performance desktop workbench dedicated entirely to system design and cloud architecture modeling.
  - Simplified codebase, faster builds, and zero dead dependencies.

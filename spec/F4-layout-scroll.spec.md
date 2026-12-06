# Specification F4: Root Layout & Scrolling Architecture

## Objective
Establish a robust, fully scrollable layout architecture where the root container uses height 100%, flex/grid children enforce `min-height: 0`, the tool rail, Shape Library, properties panel, and command palette scroll correctly without canvas pan/zoom interference, and scrollbars adhere to the Drafting Desk design system (rounded thumb/track, scrollbar-gutter stable).

## Key Implementation Details
1. **Root & Shell Layout**:
   - `html`, `body`, `#root` set to height `100%`, width `100%`, overflow `hidden`.
   - AppShell uses a strict vertical flex/grid layout (`topbar` -> `body` with `min-height: 0` -> `statusbar`).
2. **Tool Rail (D6)**:
   - `lumio-shell-rail` configured with `overflow-y: auto`, `min-height: 0`, and custom scrollbars.
3. **Properties Panel (D10)**:
   - Inspector container has `display: flex`, `flex-direction: column`, `min-height: 0`. Sticky header, scrolling body via `ScrollArea`.
4. **Shape Library (D5)**:
   - Positioned with viewport-aware `max-height`, sticky search header, independent category rail and tile grid scrolling.
5. **Command Palette (D4)**:
   - `max-height: min(60vh, 400px)`, `scroll-padding-top` matching sticky headers, `scrollIntoView({ block: 'nearest' })`.
6. **Wheel Isolation**:
   - Scrollable containers over React Flow have `overscroll-behavior: contain` and `.nopan`, `.nodrag`, `.nowheel` classes.
7. **Scrollbars**:
   - Styled via `custom-scrollbar` with rounded thumb/track (`borderRadius: full`), `scrollbar-gutter: stable`.

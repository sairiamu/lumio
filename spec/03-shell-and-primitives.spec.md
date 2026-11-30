# Specification 03: Skeuomorphic UI Primitives & App Shell Layout Grid

## Approach
- **Modular Primitives (`src/design/primitives/`)**: Implemented 15 accessible, token-based UI primitives (`Button`, `IconButton`, `Toggle`, `Panel`, `PanelHeader`, `Field`, `Input`, `Select`, `Tabs`, `Tooltip`, `Menu`, `Kbd`, `Badge`, `Divider`, `ScrollArea`) adhering to the Drafting Desk skeuomorphic visual identity.
- **Layout Grid (`src/app/AppShell.tsx`, `src/app/shell.css`)**: Implemented a robust flexbox-based layout grid enforcing spacing scales (top bar 40px, tool rail 48px, inspector 320px resizable, status bar 24px, center canvas, and collapsed bottom simulation console).
- **Chrome Migration**: Migrated core shell chrome components (`ToolBar`, `ToolButton`, `StatusBar`, `PropertiesPanel`) to use design tokens and new primitives while preserving exact Zustand store bindings and keyboard shortcuts.

## Verification & Compliance
- **Unit Tests**: Primitives tested with Vitest unit test suites (`primitives.test.tsx`).
- **Token Checks**: `check-tokens.mjs` verifies WCAG contrast ratios and allowlisted legacy effects.
- **Production Build**: Verified clean compilation and bundling via Vite and TypeScript typechecking.

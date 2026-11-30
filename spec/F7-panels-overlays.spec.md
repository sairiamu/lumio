# Specification F7: Panels & Overlays Engineering Refactoring

## Objective
Refactor remaining panels (`PropertiesPanel`, `ShapeLibrary`) and overlays (`CommandPalette`, modals: `ExportModal`, `HelpModal`, `ShareModal`, `TemplateModal`, `ThemePicker`) to fully adhere to the Drafting Desk engineering-instrument material design system (using `Bezel`, `Plate`, `Key`, `Lcd`, `Led`, solid surface tokens, and zero glassmorphism).

## Key Implementation Details
1. **Properties Panel (`PropertiesPanel.tsx`)**:
   - Uses `Panel` (elevation 2), sticky header plate, independent scrollable `ScrollArea` body.
2. **Shape Library (`ShapeLibrary.tsx`)**:
   - Uses `Bezel` container (`elevation.3`, radius `xl`), inset search well, raised keys for category selection, and token-styled grid items.
3. **Command Palette (`CommandPalette.tsx`)**:
   - Uses solid `surface-panel` (`elevation.4`), inset search input, category plates, and active command row highlighting with yellow lamp indicator.
4. **Modals**:
   - All modals restyled with solid `surface-panel` / `surface-overlay`, bezel frames, and F2 token borders/shadows.

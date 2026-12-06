# Specification F6: Shell Chrome Engineering-Instrument Material

## Objective
Apply the Drafting Desk engineering-instrument material system strictly to shell chrome (Top Bar, Tool Rail, Floating Bottom Toolbar, Status Bar) using dedicated primitives (`Key`, `Toggle`, `Lcd`, `Led`, `Plate`, `Bezel`) and instrument tokens, while removing all off-identity chromatic colors (indigo/purple/green/red) from chrome UI.

## Key Implementation Details
1. **New UI Primitives (`src/design/primitives/`)**:
   - `Key.tsx`: Raised instrument key with `e1`, pressed state (1px travel), and active yellow lamp indicator.
   - `Toggle.tsx`: Binary switch primitive.
   - `Lcd.tsx`: Inset instrument display well with tabular mono digits.
   - `Led.tsx`: Status lens with radial gradient and glow.
   - `Plate.tsx`: Etched label plate.
   - `Bezel.tsx`: Raised container frame (`e3`, radius `xl`).
2. **Chrome Migration**:
   - `TitleBar.tsx`: Flush top bar (`data-flush`), inset well for project name, unsaved LED indicator.
   - `StatusBar.tsx`: Instrument strip with etched mode plate, status LED, and LCD wells for element count and zoom percentage.
   - `ToolBar.tsx` / `ToolButton.tsx`: Vertical instrument rack with raised keys and active yellow lamp indicator.
   - `PenToolbar.tsx`: Floating bezel container with instrument keys.
3. **Verification**:
   - Verified via automated token checks, vitest unit test suites, and production build.

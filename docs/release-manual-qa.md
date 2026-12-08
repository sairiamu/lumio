# Release Manual QA Checklist

Run these checks in both Blueprint (dark) and Vellum (light) before each release. Start with a clean project and confirm the canvas, rail and status bar are visible.

## Left rail

- [ ] **Select (V):** click selects a node; empty canvas clears selection and closes or empties Properties.
- [ ] **Rectangle (R):** click canvas to place a centered rectangle, select it and return to Select.
- [ ] **Circle (C):** click canvas to place a centered circle, select it and return to Select.
- [ ] **Diamond (D):** click canvas to place a centered diamond, select it and return to Select.
- [ ] **Text (T):** click canvas to place a text node with a readable label, select it and return to Select.
- [ ] **Card (K):** click canvas to place a card, select it and return to Select.
- [ ] **Draw (P):** drag on canvas to draw a visible stroke; verify drawing controls appear.
- [ ] **Eraser (E):** erase a stroke and verify it is removed.
- [ ] **Shape Library (L):** open the docked library without covering canvas controls; choose an item and click canvas to place a titled, icon-bearing universal node.
- [ ] **Architecture Catalog (A):** open the docked catalog; choose an item and click canvas to place a titled, icon-bearing universal node with catalog semantics.
- [ ] **Architecture Guard (Ctrl+Alt+G):** open the validation panel, run a scan, inspect an issue if present, and close the panel.
- [ ] **Templates (Ctrl+Shift+T):** open the template picker, browse/scroll, choose a template and verify the canvas updates.
- [ ] **Export (Ctrl+E):** open export options and export the current diagram successfully.

## Cross-tool checks

- [ ] Every rail button has a visible icon, tooltip/shortcut, active state and keyboard focus ring.
- [ ] Escape cancels an armed placement or closes the topmost panel/modal.
- [ ] Placing a node does not change canvas zoom or viewport.
- [ ] Selecting a node opens Properties; clicking empty canvas clears it.
- [ ] Undo removes each placed node; redo restores it.
- [ ] Command Palette opens with Ctrl+K, its title and placeholder agree, and results remain readable.
- [ ] Status bar shows `Elements n`, the current zoom, active tool and saved/unsaved state.
- [ ] Panel text, borders, close controls, scrollbars, node labels and canvas grid are readable in both themes.

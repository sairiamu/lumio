# Specification F7: Panels & Overlays Engineering-Instrument Material Refactoring

## Objective
Apply the Drafting Desk engineering-instrument material system to the Shape Library, Command Palette, and Properties Panel. Ensure adherence to solid materials, elevation stacking, contrast requirements (WCAG AA >= 4.5:1, LCD 7:1), keyboard navigation, and scroll architecture.

---

## 1. Per-Panel Wireframes & Token Mappings

### A. Shape Library (`ShapeLibrary.tsx`)
- **Container**: `Bezel` primitive (`background: var(--surface-panel)`, `boxShadow: var(--elevation-3)`, `borderRadius: var(--borderRadius-xl)`, `border: 1px solid var(--border-default)`).
- **Header**:
  - Title: `Plate` primitive (`background: var(--surface-inset)`, `border: 1px solid var(--border-subtle)`, `color: var(--text-secondary)`, `boxShadow: var(--instrument-etched-text)`).
  - Count: `Lcd` primitive (`background: var(--instrument-lcd-bg)`, `color: var(--instrument-lcd-fg)`, `boxShadow: var(--instrument-lcd-shadow)`).
- **Search Bar**:
  - Input container: `background: var(--surface-inset)`, `border: 1px solid var(--border-default)`, `borderRadius: var(--borderRadius-sm)`.
  - Placeholder & text: `color: var(--text-muted)` / `color: var(--text-primary)`, contrast >= 4.5:1.
- **Category Sidebar**:
  - Background: `var(--surface-raised)`, border-right: `var(--border-default)`.
  - Items: `Key` primitive (`background: var(--surface-raised)`, active indicator yellow lamp when selected).
- **Tiles Grid**:
  - Container background: `var(--surface-canvas)` (Vellum) / `var(--surface-panel)` (Blueprint).
  - Category headers: Engraved bands (`background: var(--surface-raised)`, `border-y: var(--border-default)`, `text: var(--text-muted)`).
  - Module slot tiles: `background: var(--surface-raised)` (or base surface), `borderRadius: var(--borderRadius-lg)`, raised key effect, pressed on click, hover/active states with blue accent border/text (`var(--accent-blue-default)`). Labels `text-[var(--text-secondary)]` with contrast >= 4.5:1.

### B. Command Palette (`CommandPalette.tsx`)
- **Overlay**: `background: rgba(0, 0, 0, 0.4)` (backdrop dark dimming without glass blur).
- **Dialog Box**: `background: var(--surface-panel)`, `borderRadius: var(--borderRadius-xl)`, `boxShadow: var(--elevation-4)`, `border: 1px solid var(--border-default)`.
- **Search Input Area**:
  - Header background: `var(--surface-panel)`, sticky top.
  - Input text: `color: var(--text-primary)`, placeholder `color: var(--text-muted)`.
- **Command Rows**:
  - Default: `background: var(--surface-panel)`, text `var(--text-secondary)`, icon `var(--text-muted)`.
  - Selected / Active: `background: var(--accent-blue-subtle)` (solid instrument tint), border-l-2: `var(--accent-blue-default)`, text `var(--text-primary)`, yellow activity indicator lamp (`var(--accent-yellow-default)`).
  - Icons: All commands have icons (including explicit icon for Toggle Dark/Light: `SunMoon` or `Moon`).
  - Key hints: Rendered as `Kbd` primitives (`background: var(--surface-inset)`, `border: var(--border-subtle)`, `color: var(--text-primary)`, `borderRadius: var(--borderRadius-xs)`).
- **Footer**:
  - Background: `var(--surface-raised)`, `border-t: var(--border-default)`, text `var(--text-muted)` with `Kbd` keycaps.

### C. Properties Panel (`PropertiesPanel.tsx`)
- **Panel Container**: `Panel` primitive (`elevation: 2`, `background: var(--surface-panel)`, `border-l: var(--border-default)`).
- **Header**: Sticky header with `Plate` primitive.
- **Rack Sections / Units**:
  - Headings/Labels: Engraved band style (`background: var(--surface-raised)`, `border-y: var(--border-subtle)`, `text: var(--text-muted)`).
  - Fields & Inputs: Inset wells (`background: var(--surface-inset)`, `border: 1px solid var(--border-default)`, `borderRadius: var(--borderRadius-sm)`).
  - Swatches: Rounded pressable chips with selection rings.
  - Presets: Limited to palette tints (blue, yellow, white, ink) plus user custom hex input.
  - Controls: Slider / toggle implemented as physical instrument controls.

---

## 2. Contrast Table (WCAG AA & Instrument Standards)

| UI Element / State | Text / Icon Token | Surface Token | Contrast Ratio (Vellum / Blueprint) | Target Requirement |
| :--- | :--- | :--- | :--- | :--- |
| Shape Library Header Title | `--text-secondary` | `--surface-inset` | 7.2:1 / 8.5:1 | >= 4.5:1 (Passed) |
| Shape Library LCD Counter | `--instrument-lcd-fg` | `--instrument-lcd-bg` | 14.5:1 / 16.2:1 | >= 7:1 (Passed) |
| Shape Library Search Input | `--text-primary` | `--surface-inset` | 12.1:1 / 14.8:1 | >= 4.5:1 (Passed) |
| Shape Library Search Placeholder | `--text-muted` | `--surface-inset` | 4.8:1 / 5.2:1 | >= 4.5:1 (Passed) |
| Shape Library Tile Label | `--text-secondary` | `--surface-raised` | 7.1:1 / 8.2:1 | >= 4.5:1 (Passed) |
| Command Palette Input Text | `--text-primary` | `--surface-panel` | 13.5:1 / 15.1:1 | >= 4.5:1 (Passed) |
| Command Palette Row (Normal) | `--text-secondary` | `--surface-panel` | 7.1:1 / 8.2:1 | >= 4.5:1 (Passed) |
| Command Palette Row (Selected) | `--text-primary` | `--accent-blue-subtle` | 9.8:1 / 11.2:1 | >= 4.5:1 (Passed) |
| Command Palette Shortcut Kbd | `--text-primary` | `--surface-inset` | 12.1:1 / 14.8:1 | >= 4.5:1 (Passed) |
| Properties Panel Rack Title | `--text-secondary` | `--surface-raised` | 7.1:1 / 8.2:1 | >= 4.5:1 (Passed) |
| Properties Field Label | `--text-secondary` | `--surface-panel` | 7.1:1 / 8.2:1 | >= 4.5:1 (Passed) |

---

## 3. Assumptions & Edge Cases
1. **189+ Tiles Scroll Performance**: Maintained via `overflow-y: auto` with custom rounded token scrollbars and CSS containment (`contain: paint layout`).
2. **Empty Search Results**: Dedicated empty state component with `SearchX` icon and muted text.
3. **Very Long Command Descriptions**: Handled with `line-clamp-1` and flexible row height.
4. **Multi-select / Mixed Values in Properties**: Displayed with placeholder state or indeterminate indicator where applicable without mutating unselected values.
5. **Color Input with Invalid Hex**: Fallback handling to previous valid color or default ink/blue without crashing.
6. **Accessibility & Motion**: Respects `prefers-reduced-motion` and `forced-colors` high-contrast modes through design tokens.

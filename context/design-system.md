# Drafting Desk Design System Specification & Primitives Catalog

## Visual Identity & Philosophy
Lumio uses the **"Drafting Desk"** visual identity: restrained skeuomorphism utilizing physical instrument metaphors (raised physical keys, inset input wells, drafting paper textures, and a single consistent top-left light source) with consistent rounded corners. 

- **Palette**: Strictly restricted to **orange, white, and GitHub blue** (with deep navy ink for text).
- **Themes**: Dark **"Blueprint"** (default) and light **"Vellum"** (secondary).
- **Prohibited**: `backdrop-filter`, `backdrop-blur`, claymorphism pastel 3D pills, and photoreal textures.

---

## Token Architecture (W3C DTCG Standard)
Tokens flow downward hierarchically:
`primitive` → `semantic` → `component` (+ `material` & `instrument`).

- **Primitive Tokens**: Color ramps (blue, orange, neutral, status), spacing (4px scale), radius (`xs`, `sm`, `md`, `lg`, `xl`, `full`), typography (`Inter`, `JetBrains Mono`), z-index, durations.
- **Semantic Tokens**: Surfaces (`canvas`, `panel`, `raised`, `inset`, `overlay`), borders (`subtle`, `default`, `strong`, `focus`), text (`primary`, `secondary`, `muted`, `on-accent`, `link`), accents, and category tints/bands.
- **Material & Instrument Tokens**: Physical elevation layers (`elevation.0..4`), bezels, keys, wells, etched text, LCD displays, LEDs, jacks, cables, and paper textures.
- **Component Tokens**: Mappings for nodes, edges, handles, panels, toolbars, Shape Library, Command Palette, inspector, and simulation heat scales.

---

## UI Primitives Catalog

| Primitive | Key Props | States Supported | Usage |
| :--- | :--- | :--- | :--- |
| `Button` | `variant`, `size`, `pressed`, `icon` | Rest, Hover, Active, Focus, Disabled | Primary & secondary action buttons with physical raised key feel. |
| `IconButton` | `icon`, `label`, `active`, `shortcut` | Rest, Hover, Active, Focus, Disabled | Compact tool buttons and action triggers with tooltips. |
| `Toggle` | `pressed`, `onPressedChange` | On, Off, Hover, Focus, Disabled | Binary switches and toggle states. |
| `Panel` | `elevation` (0-4) | Rest | Instrument panel containers with material shadows. |
| `PanelHeader` | `title`, `icon`, `onClose` | Rest | Standardized header band for inspector and tool panels. |
| `Field` | `label`, `error`, `hint`, `required` | Rest, Error | Form field wrapper with label and error handling. |
| `Input` | `size`, `icon`, standard input props | Rest, Focus, Disabled | Inset text input well. |
| `Select` | `options`, `onChange`, `size` | Rest, Focus, Disabled | Dropdown selector with chevron. |
| `Tabs` | `tabs`, `activeId`, `onChange` | Active, Hover, Rest | Segmented index tabs. |
| `Tooltip` | `content`, `shortcut`, `side` | Visible, Hidden | Floating tooltip with keyboard shortcut badge (`Kbd`). |
| `Menu` | `trigger`, `items` | Open, Closed, Hover | Context or dropdown menu with WAI-ARIA support. |
| `Kbd` | `children` | Rest | Keyboard shortcut badge styling. |
| `Badge` | `variant` (success/warning/danger/info) | Rest | Status and tag indicators. |
| `Divider` | `orientation` (horizontal/vertical) | Rest | Structural separators. |
| `ScrollArea` | `children` | Scrollable | Custom styled scrollable container. |
| `Key` | `active`, `pressed`, `children` | Rest, Hover, Active | Raised physical instrument key with lamp indicator. |
| `Lcd` | `value`, `label` | Rest | Inset instrument display well with tabular mono digits. |
| `Led` | `color`, `glow` | On, Off | Status lens with radial gradient and glow. |
| `Plate` | `children` | Rest | Etched label plate for rack units and section headings. |
| `Bezel` | `children` | Rest | Raised container frame (`e3`, radius `xl`). |

---

## Do's and Don'ts
- **DO** use semantic design tokens (`var(--surface-raised)`, `var(--text-primary)`, etc.) for all styling.
- **DO** respect WCAG AA contrast ratios (4.5:1 for text, 3:1 for essential UI boundaries, 7:1 for LCD instruments).
- **DO** use dual focus rings (`var(--focus-ring)`) for visibility on both white and orange fills.
- **DON'T** use raw color, box-shadow, or gradient literals outside `src/design/`.
- **DON'T** use `backdrop-filter` or `backdrop-blur`.
- **DON'T** use orange as text color; text on orange fills must use deep navy ink.
- **DON'T** use zero radius or raw pixel radii (`0px`).

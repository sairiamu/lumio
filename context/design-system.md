# Drafting Desk Design System Specification

## Visual Identity & Philosophy
Lumio uses the **"Drafting Desk"** visual identity: restrained skeuomorphism utilizing physical instrument metaphors (raised physical keys, inset input wells, drafting paper textures, and a single consistent top-left light source). 

- **Palette**: Strictly restricted to **yellow, blue, and white** (with deep navy ink for text).
- **Themes**: Light **"Vellum"** (default) and dark **"Blueprint"** (secondary).
- **Prohibited**: `backdrop-filter`, `backdrop-blur`, claymorphism pastel 3D pills, and photoreal textures.

---

## Token Architecture (W3C DTCG Standard)
Tokens flow downward hierarchically:
`primitive` → `semantic` → `component` (+ `material`).

- **Primitive Tokens**: Color ramps (blue, yellow, neutral, status), spacing (4px scale), radius, typography (`Inter`, `JetBrains Mono`), z-index, durations.
- **Semantic Tokens**: Surfaces (`canvas`, `panel`, `raised`, `inset`), borders (`subtle`, `default`, `strong`, `focus`), text (`primary`, `secondary`, `muted`, `on-accent`, `link`), accents, and category tints/bands.
- **Material Tokens**: Physical elevation layers (`elevation.0..3`), bevels (`raised`, `inset`), 2-stop vertical gradients, and paper textures.
- **Component Tokens**: Mappings for nodes, edges, handles, panels, toolbars, inspector, and simulation heat scales.

---

## Do's and Don'ts
- **DO** use semantic design tokens (`var(--surface-raised)`, `var(--text-primary)`, etc.) for all styling.
- **DO** respect WCAG AA contrast ratios (4.5:1 for text, 3:1 for essential UI boundaries).
- **DO** use dual focus rings (`var(--focus-ring)`) for visibility on both white and yellow fills.
- **DON'T** use raw color, box-shadow, or gradient literals outside `src/design/`.
- **DON'T** use `backdrop-filter` or `backdrop-blur`.
- **DON'T** use yellow as text color; text on yellow fills must use deep navy ink.
- **DON'T** distinguish node categories by hue alone (always pair with header band and icon glyph).

# Specification 02: Design Token Pipeline & Drafting Desk Visual Identity

## Approach
- **W3C DTCG Format**: Design tokens are authored in structured JSON (`src/design/tokens/{primitive.json, semantic.json, material.json, component.json}`) using `$value`, `$type`, and `$description`.
- **Automated Generation**: `scripts/build-tokens.mjs` compiles primitive, semantic, material, and component tokens into generated theme CSS files (`vellum.css`, `blueprint.css`), `tokens.css`, and wires Tailwind v4 `@theme` variables.
- **Automated Verification**: `scripts/check-tokens.mjs` computes WCAG AA contrast ratios (4.5:1 text, 3:1 boundary) across Vellum and Blueprint themes and scans `src/` for forbidden CSS literals (`backdrop-filter`, raw hex/rgb outside design module).
- **Compatibility Shims**: `src/design/legacy-aliases.css` provides graceful shims for legacy classes (`.glass-panel`, `--bg-base`, etc.) annotated with migration comments for Step 3.

## Rejected Alternatives
1. **Runtime CSS-in-JS Style Injection**: Rejected because it lacks a static single source of truth, bypasses build-time token linting and contrast checking, and increases runtime overhead in Tauri.
2. **Manual CSS Variable Editing**: Rejected because manual edits lead to design drift, missing themes, and inability to automate WCAG compliance checks.

## Assumptions
- Reserved functional status hues (error, success, warning) are restricted strictly to status indicators and simulation heat scales, accompanied by icons/patterns so color is never the sole signal.
- Node categories are distinguished by header-band patterns, icon glyphs, and category tints rather than hue alone.

## Non-Goals
- Complete component-level re-theming (handled in Step 3).
- Dynamic runtime theme editor UI.

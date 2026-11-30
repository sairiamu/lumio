# Specification F2: Material v2 & Design Token Layer Extension

## Objective
Extend the Lumio design-token layer with an all-rounded radius scale (removing 0 and 2), elevation 0-4 stack with solid layers and top-left light sources, solid-material and engineering-instrument tokens, and enforce them via automated verification scripts.

## Key Changes
1. **Radius Scale**: Standardized to `xs` (4), `sm` (6), `md` (8), `lg` (12), `xl` (16), `full` (9999). Removed `0` and `2`.
2. **Elevation 0–4**: Solid layers with +y shadow offsets, top inner highlights in dark theme, and dark-theme surface lightness progression >= 3% per level.
3. **Solid Material & Instruments**: Tokens for bezel, key / key-pressed, well, etched-text, LCD, LED variants (`off`, `blue`, `yellow`, `ok`, `warn`, `error`), jack, and cable.
4. **Solidity Enforcement**: Strict alpha = 1 for surfaces/fills unless explicitly flagged with `$extensions.allowAlpha`.
5. **Fx Levels**: Support for `[data-fx="lite"]` overriding gradients and shadows with crisp 1px borders.
6. **Automated Checks (`check-tokens.mjs`)**: Enforces alpha solidity, elevation progression & lightness steps, banned border-radius literals, WCAG AA contrast + 7:1 LCD contrast.
7. **Developer Material Gallery (`MaterialGallery.tsx`)**: Dev-only preview gallery gated by `import.meta.env.DEV`.

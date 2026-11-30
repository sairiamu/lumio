# ADR 0004: Solid Engineering Skeuomorphism & Tokenization (Superseding ADR 0003 specifics)

- **Status**: Accepted
- **Date**: 2025-02-26
- **Context**: ADR 0003 established the Drafting Desk visual identity, prohibiting glassmorphism and establishing light/dark themes. However, initial implementation retained some legacy radius values (0, 2px), an incomplete 3-tier elevation system, and lacked explicit instrument material tokens (LCD, LED, jack, cable) and strict solidity checks.
- **Decision**:
  - **Supersede in ADR 0003**: 
    - Radius scale is updated to `xs` (4), `sm` (6), `md` (8), `lg` (12), `xl` (16), `full`. Removed 0 and 2.
    - Elevation is expanded to 5 tiers (`elevation.0` through `elevation.4`), enforcing top-light shading, navy-tinted shadows in Vellum, and surface lightness elevation steps >= 3% plus top inner highlights in Blueprint.
    - Strict solidity: alpha = 1 on all surface and fill tokens unless explicitly flagged with `$extensions.allowAlpha`.
    - Introduction of dedicated engineering instrument material tokens (bezel, key, well, etched text, LCD, LED variants, jack, cable).
- **Consequences**:
  - Uncompromising physical workstation feel with predictable, high-contrast engineering instruments.
  - Fully automated build-time token checks preventing visual regressions or contrast violations.

# ADR 0002: Design Token Architecture

- **Status**: Accepted
- **Date**: 2025-02-25
- **Context**: To maintain absolute visual consistency across the "Drafting Desk" aesthetic and prevent ad-hoc color and dimension usage, styles must be strictly decoupled from component code and centralized into a generated, typed design token system.
- **Decision**:
  - Establish a dedicated `src/design/` module containing immutable design tokens for colors, typography, spacing, border-radius, and material surface elevations.
  - Enforce a strict "Never" rule prohibiting raw color, box-shadow, or gradient literals outside `src/design/`.
  - Automatically generate token declarations from source-of-truth definitions without manual hand-edits.
- **Alternatives Considered**:
  - *Alternative 1*: Continue using Tailwind utility classes with ad-hoc inline hex codes and inline styles. (Rejected due to design drift and lack of strict enforcement).
  - *Alternative 2*: Dynamic runtime theme injection without static token typing. (Rejected due to type safety loss and refactoring overhead).
- **Consequences**:
  - Complete elimination of unmanaged CSS literals in feature components.
  - Predictable light ("Vellum") and dark ("Blueprint") theme switching.
  - Strict linting and build checks on token usage.

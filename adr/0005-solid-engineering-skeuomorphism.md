# ADR 0005: Tiny & Consistent Border Radi

- **Status**: Accepted
- **Date**: 2025-02-26
- **Context**: Initial token designs used a larger 4–16px radius scale. However, professional engineering instruments and precision toolsets require very crisp, tight corners across all components.
- **Decision**:
  - **Very small radii by owner decision; supersedes the 4-24px scale in the v1.0 spec.**
  - Radius scale is updated to:
    - `xs`: `2px`
    - `sm`: `3px`
    - `md`: `4px`
    - `lg`: `5px`
    - `xl`: `6px`
    - `pill`: `9999px`
  - All rectangular surfaces (panels, modals, cards, inputs, buttons, node bodies, menus, toasts, command palettes, tooltips) must use `--borderRadius-*` tokens. `pill` / circle is reserved exclusively for LED dots, badges, avatar-like dots, and connection/resizer handles.
- **Consequences**:
  - Crisp, professional instrument aesthetic.
  - Consistent token-driven corner radii across the entire application.

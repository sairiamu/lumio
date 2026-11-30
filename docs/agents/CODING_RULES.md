# Coding Rules & Standards

- **Purpose**: Define strict coding standards, type safety rules, and architectural guidelines for developers and agents.
- **Scope**: All TypeScript, CSS, and Rust source files in Lumio.
- **Authoritative References**: [AGENTS.md](file:///C:/dev/lumio/AGENTS.md), [TOKENS.md](file:///C:/dev/lumio/docs/design-system/TOKENS.md).
- **Dependencies**: React 18, TypeScript 5.x, Tailwind CSS v4.
- **Constraints**: No `any` types; component files capped around 150 lines where possible; reuse canonical types.
- **Related Documents**: [DOMAIN_GUIDE.md](file:///C:/dev/lumio/docs/agents/DOMAIN_GUIDE.md), [COMPONENT_GUIDELINES.md](file:///C:/dev/lumio/docs/design-system/COMPONENT_GUIDELINES.md).

---

## Key Rules

1. **Strict Type Safety**: Never use `any`. Define explicit interfaces and reuse canonical types from `src/types/` or `src/domains/`.
2. **Design Tokens Only**: Never hardcode colors in components. Always reference CSS variables (`var(--bg-surface)`, `var(--accent-primary)`, etc.).
3. **UI vs Domain Separation**: UI components must not contain business logic or direct state mutations without domain store actions.
4. **Testing**: Add Vitest unit tests for new domain models and validation rules.

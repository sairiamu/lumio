# Design System Tokens

- **Purpose**: Define the single source of truth for all design tokens in Lumio across Dark and Light engineering workbench themes.
- **Scope**: CSS variables (`src/index.css`), theme definitions (`src/themes/themes.ts`), and UI components.
- **Authoritative References**: [TOKENS.md](file:///C:/dev/lumio/docs/design-system/TOKENS.md), [DESIGN_PRINCIPLES.md](file:///C:/dev/lumio/docs/design-system/DESIGN_PRINCIPLES.md).
- **Dependencies**: Tailwind CSS v4.
- **Constraints**: Never hardcode colors in components; always reference CSS variables.
- **Related Documents**: [COMPONENT_GUIDELINES.md](file:///C:/dev/lumio/docs/design-system/COMPONENT_GUIDELINES.md).

---

## 1. Primitive Tokens (Palette & Scale)

### Neutral Scale (Graphite / Slate)
- `neutral-0`: `#FFFFFF`
- `neutral-50`: `#F8F9FA`
- `neutral-150`: `#F1F3F5`
- `neutral-950`: `#161920` (Dark Elevated Surface)
- `neutral-1000`: `#0D0F12` (Dark Base Background)

### Accent Scale (Precision Indigo)
- `accent-500`: `#6366F1` (Primary Workbench Action)
- `accent-600`: `#4F46E5`

### Functional Status Scale
- `success`: `#10B981`
- `warning`: `#F59E0B`
- `danger`: `#EF4444`
- `info`: `#3B82F6`

---

## 2. Semantic Design Tokens

| Token Name | Dark Theme | Light Theme | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-base` | `#0D0F12` | `#F8F9FA` | Primary application background |
| `--bg-surface` | `#161920` | `#FFFFFF` | Panels, toolbars, cards |
| `--bg-elevated` | `#1E222B` | `#F1F3F5` | Dropdowns, dialogs, active tabs |
| `--border-default` | `#2A2F3D` | `#DDE1E5` | Structural borders & dividers |
| `--border-focus` | `#6366F1` | `#4F46E5` | Focused inputs and active controls |
| `--text-primary` | `#F8F9FA` | `#111827` | Primary headings and body text |
| `--text-muted` | `#9CA3AF` | `#6B7280` | Secondary labels and hints |
| `--accent-primary` | `#6366F1` | `#4F46E5` | Primary buttons and selection states |

# Lumio Design Tokens

This document defines the single source of truth for all design tokens in Lumio, categorized into primitive tokens, semantic tokens, and component-specific tokens across Dark and Light themes.

---

## 1. Primitive Tokens (Palette & Scale)

### Neutral Scale (Graphite / Slate)
- `neutral-0`: `#FFFFFF` (Light Surface / Dark Text)
- `neutral-50`: `#F8F9FA`
- `neutral-100`: `#F1F3F5`
- `neutral-200`: `#E9ECEF`
- `neutral-300`: `#DEE2E6`
- `neutral-400`: `#CED4DA`
- `neutral-500`: `#ADB5BD`
- `neutral-600`: `#6C757D`
- `neutral-700`: `#495057`
- `neutral-800`: `#343A40`
- `neutral-900`: `#212529`
- `neutral-950`: `#161920` (Dark Elevated Surface)
- `neutral-1000`: `#0D0F12` (Dark Base Background)

### Accent Scale (Precision Indigo / Blue)
- `accent-50`: `#EEF2FF`
- `accent-100`: `#E0E7FF`
- `accent-500`: `#6366F1` (Primary Workbench Action)
- `accent-600`: `#4F46E5`
- `accent-700`: `#4338CA`

### Functional Status Scale
- `success`: `#10B981` (Operational / Valid)
- `warning`: `#F59E0B` (Warning / Degraded)
- `danger`: `#EF4444` (Critical Error / Failure)
- `info`: `#3B82F6` (System Notice)

---

## 2. Semantic Design Tokens

Semantic tokens map primitive values to contextual application meanings.

| Token Name | Dark Theme | Light Theme | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-base` | `#0D0F12` | `#F8F9FA` | Primary application background |
| `--bg-surface` | `#161920` | `#FFFFFF` | Panels, toolbars, cards |
| `--bg-elevated` | `#1E222B` | `#F1F3F5` | Dropdowns, dialogs, active tabs |
| `--border-default` | `#2A2F3D` | `#DDE1E5` | Structural borders & dividers |
| `--border-focus` | `#6366F1` | `#4F46E5` | Focused inputs and active controls |
| `--text-primary` | `#F8F9FA` | `#111827` | Primary headings and body text |
| `--text-muted` | `#9CA3AF` | `#6B7280` | Secondary labels and hints |
| `--text-subtle` | `#6B7280` | `#9CA3AF` | Disabled text and watermarks |
| `--accent-primary` | `#6366F1` | `#4F46E5` | Primary buttons and selection states |
| `--accent-hover` | `#4F46E5` | `#4338CA` | Hover state for accent buttons |

---

## 3. Spacing, Radius, & Elevation Standards

### Spacing Scale (4px Base)
- `space-1`: `4px`
- `space-2`: `8px`
- `space-3`: `12px`
- `space-4`: `16px`
- `space-5`: `20px`
- `space-6`: `24px`
- `space-8`: `32px`

### Border Radius
- `radius-sm`: `3px` (Badges, tags, tiny buttons)
- `radius-md`: `6px` (Inputs, standard buttons, panels)
- `radius-lg`: `8px` (Modals, dialogs, major cards)

### Elevation & Shadows
- *No glassmorphism, no claymorphism, no decorative glow.*
- `shadow-sm`: `0 1px 2px rgba(0, 0, 0, 0.2)` (Panels, toolbars)
- `shadow-md`: `0 4px 12px rgba(0, 0, 0, 0.3)` (Menus, dropdowns)
- `shadow-lg`: `0 12px 32px rgba(0, 0, 0, 0.4)` (Modals, dialogs)

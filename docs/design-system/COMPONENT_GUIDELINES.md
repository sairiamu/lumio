# Lumio Component Guidelines

This document outlines the standard components required for the Professional Engineering Workbench design system.

---

## Standard Components Specification

### 1. Buttons & Icon Buttons
- **Variants**: Primary (`--accent-primary`), Secondary (`--bg-surface` with `--border-default`), Ghost (`transparent` with hover tint), Danger (`--danger`).
- **States**: Default, Hover, Active, Focus Ring (`2px solid --accent-primary`), Disabled (`opacity: 0.5`).
- **Icon Buttons**: Fixed 28px/32px square footprints with centered icons, tooltip integration.

### 2. Inputs, Selects & Dropdowns
- **Appearance**: Solid neutral surface (`--bg-surface`), 1px solid border (`--border-default`), 6px radius.
- **Focus**: Border switches to `--accent-primary`, subtle ring.
- **Dropdowns**: Positioned via anchor, solid elevated background (`--bg-elevated`), sharp 1px border, shadow-md.

### 3. Tabs & Navigation Items
- **Tabs**: Bottom-border or segmented pill style; active tab highlighted with accent underline or filled surface.
- **Nav Items**: Icon + label format, full-width block with 4px rounded highlight on hover/active.

### 4. Panels, Drawers & Dialogs
- **Panels**: Fixed or collapsible side panels (Properties inspector, Component catalog) with solid background, clear header, and 1px dividing border.
- **Dialogs & Modals**: Centered overlay with solid modal background, strong header divider, footer actions (Cancel/Confirm), and Escape key / backdrop dismiss.

### 5. Status Indicators & Tables
- **Status Indicators**: 8px solid dot or status badge (Success/Green, Warning/Amber, Error/Red, Idle/Gray).
- **Tables**: Dense row height (32-36px), alternating or clean hover row background, subtle column dividers.

---

## Interaction States & Accessibility

- **Contrast**: All text items must achieve a minimum WCAG AA contrast ratio (4.5:1 for normal text, 3:1 for large text and UI components).
- **Focus Management**: Every interactive control must exhibit a clear, high-contrast keyboard focus outline.
- **ARIA Labels**: All icon buttons and non-text controls must include `aria-label` or `aria-labelledby`.

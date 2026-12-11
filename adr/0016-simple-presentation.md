# ADR 0016: Simple Node Presentation

- **Status**: Accepted
- **Date**: 2026-12-11

## Context

The previous presentation concept grew into a timeline with notes and timed playback. For an audience walkthrough, the core need is to reveal the design in a clear order without configuring slides or simulation.

## Decision

Add nodes directly to presentation order from their context menu. The presentation stage reveals each next node while keeping earlier nodes visible and shows connections only when both endpoint nodes are visible. Preserve diagram geometry and fit the viewport to the revealed set. Store the node order and chosen background in optional `layout.json` field `presentation`, schema version `1.0`.

Use design tokens for the standard white, grey, dark and brand blue backgrounds. A custom background stores a six-digit hex color. Missing node references are filtered during project load and save. Existing layout files without this field open with an empty order and white background.

## Consequences

- Presentation order follows the order nodes were added and can be toggled from the node context menu.
- The stage is read-only, uses simple keyboard and click navigation, and does not alter node positions.
- Project packs and duplicate projects retain presentation data with `layout.json`.

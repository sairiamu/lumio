# ADR 0016: Flow Playback Data and Experience

- **Status**: Accepted
- **Date**: 2026-12-11

## Context

People need a reliable way to walk an audience through a system design. Lumio previously had a presentation overlay and movable control pods, but it was removed during the product scope cleanup. Its timing and floating controls did not explain an architecture flow or bind a presentation to stable project elements.

## Decision

Reintroduce the presentation overlay pattern as **Flow playback**, with an editable ordered timeline and read-only playback. Store the optional versioned timeline in `design.json` because it is authored narrative attached to engineering entities. Steps refer to nodes and connections by stable IDs and preserve references when diagram items are deleted. The editor and player resolve missing IDs against the current graph at display time.

Playback-only styles, viewport changes, and description display are transient. They do not change the saved graph or mark the project dirty. Exit restores the viewport and selection. Reduced-motion preference disables view transitions and animated edge highlighting. The presentation uses existing project serialization, so pack import/export and project duplication retain the field.

## Consequences

- Older project files remain valid because `presentation` is optional.
- Consumers that preserve unknown design fields retain the field when re-saving.
- Suggested ordering uses graph direction; branches use stable original ordering and cycles fall back to their original relative order.
- Presentation steps contain no fabricated runtime metrics.

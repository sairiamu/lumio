# ADR 0012: Use ELK for smart graph layout

- **Status**: Accepted
- **Date**: 2026-12-08

## Context

The current `HierarchicalStrategy` assigns directional levels and does a single barycenter sort. It lays out disconnected components in strips, does not position children within compound groups, and has no edge routing or overlap postcondition. The user flow and architecture fixtures demonstrate that connected nodes should stay near their neighbors while crossing reduction and nested groups need to be first-class.

## Options

### A. Improve `HierarchicalStrategy`

This avoids a dependency and preserves the existing engine API. We would need to add proximity-sensitive level assignment, repeated crossing sweeps, compound group measurement/layout, overlap resolution, route avoidance, stable packing, and a separate tidy mode. ELK already divides layered layout into cycle breaking, layering, crossing minimization, node placement, and routing; its layered algorithm supports compound graphs and orthogonal routes. Recreating these pieces in the 404-line directional strategy would be a second graph-layout engine with a larger correctness and maintenance burden.

### B. Add `elkjs`, loaded on demand

ELK Layered supports compound graphs, crossing minimization, orthogonal routing and asynchronous execution. It can therefore provide the graph-aware full layout and group containment this task needs. Lazy dynamic import keeps it out of normal startup. Its license and bundle cost must be audited; the worker path is separately loadable for large graphs. `elkjs` is an additional dependency, but the user explicitly pre-approves it when lazy-loaded.

## Decision

Choose **B**. Use ELK Layered behind an asynchronous adapter that converts nested XYFlow groups to compound graph nodes. Preserve edge `pathType` and edge style data; layout changes node positions only, so each edge continues to render according to its chosen type. Tidy mode uses current node coordinates as ELK interactive hints and limits movement; full re-layout omits those hints. Locked nodes are treated as fixed anchors, and selected-scope layout treats the selection as a translated block while placing it around external connections. The deterministic adapter orders nodes/edges by id and configures deterministic model-order/crossing options.

ELK output sections are used as a layout routing reference where compatible with the existing edge renderer; where the renderer owns a line type's geometry, node positions are chosen to leave routing corridors and edge types remain unchanged. This ADR does not replace saved edge appearance or project schema.

## Consequences

- The ELK API and worker asset are dynamically imported only when a layout is requested; layout calculations run in the worker to keep long boards off the canvas thread.
- The adapter and tests own XYFlow hierarchy conversion, tidy stability, locking, overlap clearance, selected-scope preservation and fallbacks.
- Cancellation terminates the active worker and later layout requests create a fresh worker.
- ELK-specific graph options remain isolated in the adapter and do not leak into saved project data.

## References

- [ELK Layered algorithm reference](https://eclipse.dev/elk/reference/algorithms/org-eclipse-elk-layered.html)
- [ELK Layered algorithm overview](https://eclipse.dev/elk/blog/posts/2025/25-08-21-layered.html)
- [elkjs worker and layout API](https://github.com/kieler/elkjs)

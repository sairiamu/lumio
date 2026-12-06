# Specification F5: Nodes, Edges, Port Jacks, and Cable Styling

## Objective
Ensure nodes are never colorless, giving them solid engineering form with rounded corners, guaranteed label contrast ($\ge 4.5:1$), distinct dual selection rings, port jack handles, cable edges with solid underlays, and robust performance management (auto-switch to lite mode above 250 nodes and transient pan/zoom elevation reduction).

## Key Implementation Details
1. **Node Fill Resolver (`nodeResolver.ts`)**:
   - Resolves user fill, category default tints (`compute`, `storage`, `network`, `messaging`, `security`, `external`), or fallback surfaces.
   - Text nodes are transparent by default, receiving an accent plate when selected/hovered. Shape and card kinds are never transparent.
2. **Label Contrast**:
   - Computes contrast against resolved fill; forces deep navy ink (`#0F172A`) on yellow or light pastel fills in both themes ($\ge 4.5:1$).
3. **Port Jacks (`BaseNode.tsx` handles)**:
   - Handles styled as port jacks (ring + inset hole, $\ge 16px$ hit area, yellow on hover/connect).
4. **Cables (`CustomEdge.tsx`, `WireEdge.tsx`)**:
   - Stroke from tokens with 1px-offset solid darker underlays and yellow selection highlighters. Labels sit on rounded solid plates.
5. **Performance (`DiagramCanvas.tsx`)**:
   - Auto-switches to `[data-fx="lite"]` when node count exceeds 250. Transient `data-fx-moving` state during pan/zoom drops nodes to `e1`.

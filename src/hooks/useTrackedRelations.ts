import { useCanvasStore } from '../store/canvasStore';

export const useTrackedRelations = () => {
  const trackedNodeId = useCanvasStore((s) => s.trackedNodeId);
  const edges = useCanvasStore((s) => s.edges);

  if (!trackedNodeId) {
    return {
      trackedNodeIds: [] as string[],
      trackedEdgeIds: [] as string[],
      trackedNodeId: null as string | null
    };
  }

  // find all edges connected to tracked node
  const connectedEdges = edges.filter(
    (e) => e.source === trackedNodeId || e.target === trackedNodeId
  );

  // find all node ids on the other end
  const connectedNodeIds = connectedEdges.map((e) =>
    e.source === trackedNodeId ? e.target : e.source
  );

  return {
    trackedNodeIds: [trackedNodeId, ...connectedNodeIds],
    trackedEdgeIds: connectedEdges.map((e) => e.id),
    trackedNodeId,
  };
};

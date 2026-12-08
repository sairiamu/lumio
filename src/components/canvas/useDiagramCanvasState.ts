import { useCanvasStore } from '../../store/canvasStore';
import { useUiStore } from '../../store/uiStore';

export const useDiagramCanvasState = () => ({
  nodes: useCanvasStore((state) => state.nodes),
  edges: useCanvasStore((state) => state.edges),
  onNodesChange: useCanvasStore((state) => state.onNodesChange),
  onEdgesChange: useCanvasStore((state) => state.onEdgesChange),
  onConnect: useCanvasStore((state) => state.onConnect),
  setNodes: useCanvasStore((state) => state.setNodes),
  canvasMode: useCanvasStore((state) => state.canvasMode),
  setSelectedNodeIds: useCanvasStore((state) => state.setSelectedNodeIds),
  isGridEnabled: useCanvasStore((state) => state.isGridEnabled),
  gridStyle: useCanvasStore((state) => state.gridStyle),
  pushHistory: useCanvasStore((state) => state.pushHistory),
  setAlignmentGuides: useCanvasStore((state) => state.setAlignmentGuides),
  currentTool: useUiStore((state) => state.currentTool),
  isMinimapOpen: useUiStore((state) => state.isMinimapOpen),
});

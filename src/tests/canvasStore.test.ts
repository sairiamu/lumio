import { beforeEach, describe, expect, it } from 'vitest';
import { useCanvasStore } from '../store/canvasStore';

describe('canvas placement actions', () => {
  beforeEach(() => {
    useCanvasStore.setState({
      nodes: [], edges: [], selectedNodeIds: [], selectedEdgeIds: [],
      currentTool: 'select', canvasMode: 'diagram', zoomLevel: 0.75,
      isPanelOpen: false, pendingNodeType: null, pendingNodeTitle: null,
      pendingNodeSemantic: null, pendingCatalogItemId: null, past: [], future: [],
    });
  });

  it.each([
    ['rect', 'rect'], ['circle', 'circle'], ['diamond', 'diamond'],
    ['text', 'text'], ['card', 'card'],
  ] as const)('%s places a centered %s node and selects it', (tool, expectedType) => {
    const center = { x: 400, y: 250 };
    useCanvasStore.getState().setCurrentTool(tool);

    const id = useCanvasStore.getState().placeNodeAt(center);
    const state = useCanvasStore.getState();
    const node = state.nodes.find((candidate) => candidate.id === id);

    expect(node?.type).toBe(expectedType);
    expect(node?.position.x).toBe(center.x - (node?.width ?? 0) / 2);
    expect(node?.position.y).toBe(center.y - (node?.height ?? 0) / 2);
    expect(node?.selected).toBe(true);
    expect(state.selectedNodeIds).toEqual([id]);
    expect(state.currentTool).toBe('select');
    expect(state.isPanelOpen).toBe(true);
  });

  it('places a library item as a universal node with its title, icon, and semantics', () => {
    useCanvasStore.setState({
      currentTool: 'place', pendingNodeType: 'Database', pendingNodeTitle: 'Data Store',
      pendingNodeSemantic: { category: 'storage', metadata: { technology: 'postgresql' } },
    });

    const id = useCanvasStore.getState().placeNodeAt({ x: 250, y: 150 });
    const node = useCanvasStore.getState().nodes.find((candidate) => candidate.id === id);

    expect(node?.type).toBe('universal');
    expect(node?.data.shapeType).toBe('Database');
    expect(node?.data.title).toBe('Data Store');
    expect(node?.data.semantic).toEqual({ category: 'storage', metadata: { technology: 'postgresql' } });
  });

  it('places a catalog item as a universal node with its catalog icon and semantic data', () => {
    useCanvasStore.setState({
      currentTool: 'place', pendingCatalogItemId: 'tech_postgresql',
      pendingNodeType: 'Database', pendingNodeTitle: 'PostgreSQL Database',
    });

    const id = useCanvasStore.getState().placeNodeAt({ x: 320, y: 180 });
    const node = useCanvasStore.getState().nodes.find((candidate) => candidate.id === id);

    expect(node?.type).toBe('universal');
    expect(node?.data.catalogId).toBe('tech_postgresql');
    expect(node?.data.shapeType).toBe('Database');
    expect(node?.data.title).toBe('PostgreSQL Database');
    expect(node?.data.semantic?.category).toBe('database');
  });

  it('cancels the armed tool and pending item on Escape action', () => {
    useCanvasStore.setState({ currentTool: 'place', pendingNodeType: 'Database', pendingNodeTitle: 'Database' });
    useCanvasStore.getState().cancelPendingPlacement();

    const state = useCanvasStore.getState();
    expect(state.currentTool).toBe('select');
    expect(state.pendingNodeType).toBeNull();
    expect(state.pendingNodeTitle).toBeNull();
  });

  it('leaves the viewport zoom unchanged when placing a node', () => {
    useCanvasStore.getState().setCurrentTool('rect');
    useCanvasStore.getState().placeNodeAt({ x: 0, y: 0 });
    expect(useCanvasStore.getState().zoomLevel).toBe(0.75);
  });

  it('undo removes a placed node', () => {
    useCanvasStore.getState().setCurrentTool('card');
    useCanvasStore.getState().placeNodeAt({ x: 50, y: 50 });
    expect(useCanvasStore.getState().nodes).toHaveLength(1);

    useCanvasStore.getState().undo();
    expect(useCanvasStore.getState().nodes).toHaveLength(0);
    expect(useCanvasStore.getState().isPanelOpen).toBe(false);
  });
});

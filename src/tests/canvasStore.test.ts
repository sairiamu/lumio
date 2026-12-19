import { beforeEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { useCanvasStore } from '../store/canvasStore';
import { useUiStore } from '../store/uiStore';
import { useDiagramCanvasState } from '../components/canvas/useDiagramCanvasState';
import { splitModel } from '../domains/project';

describe('canvas placement actions', () => {
  beforeEach(() => {
    useCanvasStore.setState({
      nodes: [], edges: [], selectedNodeIds: [], selectedEdgeIds: [],
      canvasMode: 'diagram', zoomLevel: 0.75,
      isPanelOpen: false, past: [], future: [],
      gridStyle: 'lines', isGridEnabled: true,
    });
    useUiStore.setState({ currentTool: 'select', pendingNodeType: null, pendingNodeTitle: null, pendingNodeSemantic: null, pendingCatalogItemId: null });
    useUiStore.getState().setExportModalOpen(false);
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
    expect(useUiStore.getState().currentTool).toBe('select');
    expect(state.isPanelOpen).toBe(true);
  });

  it('places a library item as a universal node with its title, icon, and semantics', () => {
    useUiStore.setState({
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

  it.each(['rounded-rectangle', 'triangle', 'hexagon', 'cylinder', 'parallelogram', 'actor'])('places the %s basic shape with a centered label and resize dimensions', (shape) => {
    useUiStore.setState({ currentTool: 'select', pendingNodeType: shape, pendingNodeTitle: shape, pendingNodeSemantic: null, pendingCatalogItemId: null });
    useCanvasStore.getState().setCurrentTool('basic-shape');
    const center = { x: 300, y: 220 };
    const id = useCanvasStore.getState().placeNodeAt(center);
    const node = useCanvasStore.getState().nodes.find((candidate) => candidate.id === id);

    expect(node?.type).toBe('basic-shape');
    expect(node?.data.shapeType).toBe(shape);
    expect(node?.data.title).toBe(shape);
    expect(node?.width).toBeGreaterThan(0);
    expect(node?.height).toBeGreaterThan(0);
    expect(node?.position).toEqual({ x: center.x - (node?.width ?? 0) / 2, y: center.y - (node?.height ?? 0) / 2 });
  });

  it('places a catalog item as a universal node with its catalog icon and semantic data', () => {
    useUiStore.setState({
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
    useUiStore.setState({ currentTool: 'place', pendingNodeType: 'Database', pendingNodeTitle: 'Database' });
    useCanvasStore.getState().cancelPendingPlacement();

    const state = useUiStore.getState();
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

  it('undoes and redoes grid style changes', () => {
    useCanvasStore.getState().setGridStyle('plain');
    expect(useCanvasStore.getState().gridStyle).toBe('plain');
    expect(useCanvasStore.getState().isGridEnabled).toBe(false);
    useCanvasStore.getState().undo();
    expect(useCanvasStore.getState().gridStyle).toBe('lines');
    expect(useCanvasStore.getState().isGridEnabled).toBe(true);
    useCanvasStore.getState().redo();
    expect(useCanvasStore.getState().gridStyle).toBe('plain');
    expect(useCanvasStore.getState().isGridEnabled).toBe(false);
  });

  it('keeps grid toggle state in the saved grid style', () => {
    useCanvasStore.setState({ isDirty: false });
    useCanvasStore.getState().toggleGrid();
    expect(useCanvasStore.getState().isGridEnabled).toBe(false);
    expect(useCanvasStore.getState().gridStyle).toBe('plain');
    expect(useCanvasStore.getState().isDirty).toBe(true);
    expect(splitModel({ nodes: [], edges: [], gridStyle: useCanvasStore.getState().gridStyle }).layout.gridStyle).toBe('plain');
    useCanvasStore.getState().toggleGrid();
    expect(useCanvasStore.getState().isGridEnabled).toBe(true);
    expect(useCanvasStore.getState().gridStyle).toBe('lines');
    expect(splitModel({ nodes: [], edges: [], gridStyle: useCanvasStore.getState().gridStyle }).layout.gridStyle).toBe('lines');
  });

  it('adds selected nodes in order, toggles them out, and includes order edits in undo', () => {
    useCanvasStore.setState({ nodes: [{ id: 'a', type: 'rect', position: { x: 0, y: 0 }, data: { title: 'A', description: '', parameters: [] } }, { id: 'b', type: 'rect', position: { x: 0, y: 0 }, data: { title: 'B', description: '', parameters: [] } }], presentationLayout: { schemaVersion: '1.0', nodeOrder: [], background: { preset: 'white' } }, past: [], future: [], isDirty: false });
    useCanvasStore.getState().togglePresentationNodes(['b', 'a']);
    expect(useCanvasStore.getState().presentationLayout?.nodeOrder).toEqual(['b', 'a']);
    useCanvasStore.getState().undo();
    expect(useCanvasStore.getState().presentationLayout?.nodeOrder).toEqual([]);
    useCanvasStore.getState().redo();
    expect(useCanvasStore.getState().presentationLayout?.nodeOrder).toEqual(['b', 'a']);
    useCanvasStore.getState().togglePresentationNodes(['b']);
    expect(useCanvasStore.getState().presentationLayout?.nodeOrder).toEqual(['a']);
  });

  it('undoes and redoes timeline edits and marks them unsaved', () => {
    const step = { id: 's1', nodeIds: ['n1'], edgeIds: [], title: 'Request', durationSeconds: 5 };
    useCanvasStore.getState().setPresentation({ schemaVersion: '1.0', steps: [step] });
    expect(useCanvasStore.getState().isDirty).toBe(true);
    expect(useCanvasStore.getState().presentation?.steps).toEqual([step]);
    useCanvasStore.getState().undo();
    expect(useCanvasStore.getState().presentation?.steps).toEqual([]);
    useCanvasStore.getState().redo();
    expect(useCanvasStore.getState().presentation?.steps).toEqual([step]);
  });

  it('toggling a modal does not re-render the diagram canvas subscription', async () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    let renderCount = 0;
    const CanvasSubscription = () => {
      useDiagramCanvasState();
      renderCount += 1;
      return null;
    };

    await act(async () => root.render(createElement(CanvasSubscription)));
    const initialRenderCount = renderCount;
    await act(async () => useUiStore.getState().setExportModalOpen(true));

    expect(renderCount).toBe(initialRenderCount);
    await act(async () => root.unmount());
    useUiStore.getState().setExportModalOpen(false);
  });
});

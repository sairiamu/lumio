import { beforeEach, describe, expect, it } from 'vitest';
import { useCanvasStore } from '../store/canvasStore';
import { EdgeData } from '../types';
import { buildProjectJSON, migrateProject } from '../utils/exportUtils';

const edge = (pathType: EdgeData['pathType'] = 'bezier'): EdgeData => ({
  strokeColor: 'var(--text-muted)', strokeWidth: 2, strokeStyle: 'solid', animated: false,
  lineStart: 'none', lineEnd: 'arrow', pathType,
});

describe('connection line types', () => {
  beforeEach(() => {
    useCanvasStore.setState({
      nodes: [
        { id: 'a', type: 'rect', position: { x: 0, y: 0 }, data: { title: 'A', description: '', parameters: [] } },
        { id: 'b', type: 'rect', position: { x: 200, y: 0 }, data: { title: 'B', description: '', parameters: [] } },
        { id: 'c', type: 'rect', position: { x: 400, y: 0 }, data: { title: 'C', description: '', parameters: [] } },
      ],
      edges: [], selectedEdgeIds: [], defaultPathType: 'bezier', preferredDefaultPathType: 'bezier', past: [], future: [],
    });
  });

  it('uses the project default for new connections', () => {
    useCanvasStore.getState().setDefaultPathType('step');
    useCanvasStore.getState().onConnect({ source: 'a', target: 'b', sourceHandle: null, targetHandle: null });
    expect(useCanvasStore.getState().edges[0].data?.pathType).toBe('step');
  });

  it('changes exactly selected lines and undo restores each original style', () => {
    const initialEdges = [
      { id: 'ab', source: 'a', target: 'b', data: edge('bezier') },
      { id: 'bc', source: 'b', target: 'c', data: edge('straight') },
      { id: 'ac', source: 'a', target: 'c', data: edge('smoothstep') },
    ];
    useCanvasStore.setState({ edges: initialEdges, selectedEdgeIds: ['ab', 'bc'] });
    useCanvasStore.getState().updateEdgesData(useCanvasStore.getState().selectedEdgeIds, { pathType: 'step', strokeStyle: 'dashed', lineEnd: 'circle', strokeColor: 'var(--accent-primary-default)' });
    let current = useCanvasStore.getState().edges;
    expect(current[0].data).toMatchObject({ pathType: 'step', strokeStyle: 'dashed', lineEnd: 'circle' });
    expect(current[1].data).toMatchObject({ pathType: 'step', strokeStyle: 'dashed', lineEnd: 'circle' });
    expect(current[2].data).toEqual(initialEdges[2].data);
    useCanvasStore.getState().undo();
    current = useCanvasStore.getState().edges;
    expect(current.map((item) => item.data)).toEqual(initialEdges.map((item) => item.data));
  });

  it('round-trips a project default and explicit per-line overrides', () => {
    useCanvasStore.setState({ defaultPathType: 'smoothstep', edges: [
      { id: 'ab', source: 'a', target: 'b', data: edge('step') },
    ] });
    const loaded = migrateProject(JSON.parse(buildProjectJSON()));
    expect(loaded.defaultPathType).toBe('smoothstep');
    expect(loaded.edges?.[0].data?.pathType).toBe('step');
  });

  it('preserves old project edge path values until the user sets a new default', () => {
    const loaded = migrateProject({ version: '1.2', edges: [
      { id: 'legacy', source: 'a', target: 'b', data: edge('default') },
      { id: 'explicit', source: 'b', target: 'c', data: edge('straight') },
    ] });
    expect(loaded.edges?.map((item) => item.data?.pathType)).toEqual(['default', 'straight']);
    useCanvasStore.setState({ edges: loaded.edges ?? [] });
    useCanvasStore.getState().loadProjectDefaultPathType(loaded.defaultPathType);
    useCanvasStore.getState().setDefaultPathType('step');
    expect(useCanvasStore.getState().edges.map((item) => item.data?.pathType)).toEqual(['step', 'straight']);
    useCanvasStore.getState().undo();
    expect(useCanvasStore.getState().edges.map((item) => item.data?.pathType)).toEqual(['default', 'straight']);
  });
});

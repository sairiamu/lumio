import { beforeEach, describe, expect, it } from 'vitest';
import { Edge, Node } from '@xyflow/react';
import { BUILT_IN_TEMPLATES } from '../data/templates';
import { NodeData, EdgeData } from '../types';
import { autoLayout, autoLayoutSelected } from '../utils/layoutUtils';
import { useCanvasStore } from '../store/canvasStore';
import { buildProjectJSON, migrateProject } from '../utils/exportUtils';

const node = (id: string, x: number, y: number, parentId?: string): Node<NodeData> => ({
  id, type: 'rect', position: { x, y }, ...(parentId ? { parentId, extent: 'parent' as const } : {}),
  width: 100, height: 60, data: { title: id, description: '', parameters: [] },
});
const edge = (id: string, source: string, target: string): Edge<EdgeData> => ({
  id, source, target, data: { pathType: 'step', strokeColor: 'var(--text-muted)', strokeWidth: 2, strokeStyle: 'solid', animated: false, lineStart: 'none', lineEnd: 'arrow' },
});

function boxesOverlap(a: Node<NodeData>, b: Node<NodeData>) {
  if (a.parentId === b.id || b.parentId === a.id) return false;
  const aw = a.width ?? 100, ah = a.height ?? 60, bw = b.width ?? 100, bh = b.height ?? 60;
  return a.position.x < b.position.x + bw && a.position.x + aw > b.position.x && a.position.y < b.position.y + bh && a.position.y + ah > b.position.y;
}

function crossingCount(nodes: Node<NodeData>[], edges: Edge<EdgeData>[]) {
  const centers = new Map(nodes.map((item) => [item.id, { x: item.position.x + (item.width ?? 100) / 2, y: item.position.y + (item.height ?? 60) / 2 }]));
  const orient = (a: {x:number;y:number}, b: {x:number;y:number}, c: {x:number;y:number}) => (b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
  let count = 0;
  for (let i = 0; i < edges.length; i++) for (let j = i + 1; j < edges.length; j++) {
    const a = edges[i], b = edges[j];
    if ([a.source, a.target].some((id) => id === b.source || id === b.target)) continue;
    const p1=centers.get(a.source), p2=centers.get(a.target), p3=centers.get(b.source), p4=centers.get(b.target);
    if (p1 && p2 && p3 && p4 && orient(p1,p2,p3)*orient(p1,p2,p4)<0 && orient(p3,p4,p1)*orient(p3,p4,p2)<0) count++;
  }
  return count;
}

describe('smart layout', () => {
  beforeEach(() => useCanvasStore.setState({ nodes: [], edges: [], past: [], future: [], selectedNodeIds: [], selectedEdgeIds: [] }));
  it('reduces crossings and overlaps on the flow fixture while retaining line types', async () => {
    const nodes = [node('a', 0, 0), node('b', 0, 200), node('c', 300, 0), node('d', 300, 200)];
    const edges = [edge('ad', 'a', 'd'), edge('bc', 'b', 'c')];
    const laid = await autoLayout(nodes, edges, 'LR', undefined, { mode: 'full' });
    expect(crossingCount(nodes, edges)).toBe(1);
    expect(laid.nodes.every((a, index) => laid.nodes.slice(index + 1).every((b) => !boxesOverlap(a, b)))).toBe(true);
    expect(crossingCount(laid.nodes, edges)).toBeLessThanOrEqual(crossingCount(nodes, edges));
    expect(laid.edges.map((item) => item.data?.pathType)).toEqual(['step', 'step']);
    expect(laid.edges.every((item) => item.data?.pathType === 'step')).toBe(true);
  });

  it('keeps locked nodes fixed and children inside a resized group frame', async () => {
    const nodes: Node<NodeData>[] = [
      { ...node('group', 20, 20), type: 'group', width: 240, height: 180, data: { title: 'Services', description: '', parameters: [] } },
      node('inside-a', 20, 50, 'group'), node('inside-b', 140, 60, 'group'), node('outside', 450, 0),
    ];
    const edges = [edge('inside', 'inside-a', 'inside-b'), edge('out', 'inside-b', 'outside')];
    nodes[3].data.layoutLocked = true;
    const laid = await autoLayout(nodes, edges, 'LR', undefined, { mode: 'full' });
    expect(laid.nodes.find((item) => item.id === 'inside-a')?.position.x).toBeGreaterThanOrEqual(0);
    expect(laid.nodes.find((item) => item.id === 'inside-a')!.position.x + 100).toBeLessThanOrEqual(laid.nodes.find((item) => item.id === 'group')!.width!);
    expect(laid.nodes.find((item) => item.id === 'inside-b')!.position.x + 100).toBeLessThanOrEqual(laid.nodes.find((item) => item.id === 'group')!.width!);
    expect(laid.nodes.find((item) => item.id === 'outside')?.position).toEqual(nodes[3].position);
    expect(crossingCount(laid.nodes, edges)).toBeLessThanOrEqual(crossingCount(nodes, edges));
  });

  it('treats a collapsed group as a single layout block and preserves hidden children', async () => {
    const nodes: Node<NodeData>[] = [
      { ...node('group', 20, 20), type: 'group', width: 220, height: 150, data: { title: 'Collapsed', description: '', parameters: [], collapsed: true } },
      node('child', 30, 60, 'group'), node('outside', 420, 0),
    ];
    const edges = [edge('child-outside', 'child', 'outside')];
    const laid = await autoLayout(nodes, edges, 'LR', undefined, { mode: 'full' });
    expect(laid.nodes.find((item) => item.id === 'child')?.position).toEqual(nodes[1].position);
    expect(laid.nodes.find((item) => item.id === 'group')?.position).not.toEqual(nodes[0].position);
    expect(laid.edges[0].source).toBe('child');
    expect(laid.edges[0].data?.pathType).toBe('step');
  });

  it('is deterministic for repeated runs', async () => {
    const nodes = [node('a', 100, 100), node('b', 200, 0), node('c', 0, 200)];
    const edges = [edge('ab', 'a', 'b'), edge('ac', 'a', 'c')];
    const first = await autoLayout(nodes, edges, 'TB', undefined, { mode: 'full' });
    const second = await autoLayout(nodes, edges, 'TB', undefined, { mode: 'full' });
    expect(second.nodes.map(({ id, position }) => [id, position])).toEqual(first.nodes.map(({ id, position }) => [id, position]));
  });

  it('keeps unselected nodes fixed when laying out the selected block', async () => {
    const nodes = [node('a', 0, 0), node('b', 100, 100), node('outside', 520, 220)];
    const edges = [edge('ab', 'a', 'b'), edge('b-outside', 'b', 'outside')];
    const laid = await autoLayoutSelected(nodes, edges, ['a', 'b'], 'TB', undefined, { mode: 'full' });
    expect(laid.nodes.find((item) => item.id === 'outside')?.position).toEqual(nodes[2].position);
    expect(laid.edges.find((item) => item.id === 'b-outside')?.data?.layoutRoute).toBeUndefined();
  });

  it('round-trips edge routes in saved projects', async () => {
    const nodes = [node('a', 0, 0), node('blocker', 140, 0), node('b', 300, 0)];
    const edges = [edge('ab', 'a', 'b')];
    const laid = await autoLayout(nodes, edges, 'LR', undefined, { mode: 'full' });
    const routedEdges = laid.edges.map((item) => ({ ...item, data: { ...edges[0].data, ...item.data, layoutRoute: { points: [{ x: 180, y: 30 }] } } })) as Edge<EdgeData>[];
    useCanvasStore.setState({ nodes: laid.nodes, edges: routedEdges });
    const loaded = migrateProject(JSON.parse(buildProjectJSON()));
    expect(loaded.edges[0].data?.pathType).toBe('step');
    expect(loaded.edges[0].data?.layoutRoute).toEqual(routedEdges[0].data?.layoutRoute);
  });

  it('undo restores the original nodes and route data as one history action', async () => {
    const nodes = [node('a', 0, 0), node('b', 200, 120)];
    const edges = [edge('ab', 'a', 'b')];
    useCanvasStore.setState({ nodes, edges });
    const laid = await autoLayout(nodes, edges, 'LR', undefined, { mode: 'full' });
    useCanvasStore.getState().pushHistory();
    useCanvasStore.setState({ nodes: laid.nodes, edges: laid.edges });
    useCanvasStore.getState().undo();
    expect(useCanvasStore.getState().nodes.map(({ id, position }) => [id, position])).toEqual(nodes.map(({ id, position }) => [id, position]));
    expect(useCanvasStore.getState().edges).toEqual(edges);
  });

  it('reports before/after crossings for the built-in user flow and architecture templates', async () => {
    for (const id of ['user-flow', 'system-architecture']) {
      const template = BUILT_IN_TEMPLATES.find((item) => item.id === id)!;
      const laid = await autoLayout(template.nodes, template.edges, 'AUTO', undefined, { mode: 'full' });
      expect(laid.nodes.every((a, index) => laid.nodes.slice(index + 1).every((b) => !boxesOverlap(a, b)))).toBe(true);
      expect(crossingCount(laid.nodes, template.edges)).toBeLessThanOrEqual(crossingCount(template.nodes, template.edges));
    }
  });
});

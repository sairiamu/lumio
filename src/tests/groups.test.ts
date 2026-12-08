import { beforeEach, describe, expect, it } from 'vitest';
import { groupNodes, ungroupNodes, descendantIds, copyGroupSelection, collapsedAncestorId } from '../domains/architecture/groups';
import { useCanvasStore } from '../store/canvasStore';
import { migrateProject, buildProjectJSON } from '../utils/exportUtils';
import { Node, Edge } from '@xyflow/react';
import { EdgeData, NodeData } from '../types';

const nodes: Node<NodeData>[] = [
  { id: 'a', type: 'rect', position: { x: 20, y: 30 }, width: 80, height: 50, data: { title: 'A', parameters: [], description: '' } },
  { id: 'b', type: 'rect', position: { x: 150, y: 90 }, width: 90, height: 60, data: { title: 'B', parameters: [], description: '' } },
];
const edges: Edge<EdgeData>[] = [{ id: 'ab', source: 'a', target: 'b', data: { strokeColor: 'var(--text-muted)', strokeWidth: 2, strokeStyle: 'solid', animated: false, lineStart: 'none', lineEnd: 'arrow', pathType: 'default' } }];

describe('group sub-boards', () => {
  beforeEach(() => useCanvasStore.setState({ nodes: [], edges: [], selectedNodeIds: [], selectedEdgeIds: [], past: [], future: [] }));

  it('groups and ungroups without changing ids, edge endpoints, or absolute positions', () => {
    const grouped = groupNodes(nodes, ['a', 'b'])!;
    const group = grouped.find((node) => node.type === 'group')!;
    expect(grouped.map((node) => node.id).sort()).toEqual(['a', 'b', group.id].sort());
    expect(grouped.filter((node) => node.parentId === group.id)).toHaveLength(2);
    const restored = ungroupNodes(grouped, [group.id]);
    expect(restored.map((node) => ({ id: node.id, position: node.position }))).toEqual(nodes.map((node) => ({ id: node.id, position: node.position })));
    expect(edges.map(({ id, source, target }) => ({ id, source, target }))).toEqual([{ id: 'ab', source: 'a', target: 'b' }]);
  });

  it('allows nesting to three levels and rejects a fourth', () => {
    const first = groupNodes(nodes, ['a', 'b'])!;
    const group1 = first.find((node) => node.type === 'group')!;
    const nestedA = first.find((node) => node.id === 'a')!;
    const nestedB = first.find((node) => node.id === 'b')!;
    const second = groupNodes(first, [nestedA.id, nestedB.id])!;
    const group2 = second.find((node) => node.type === 'group' && node.id !== group1.id)!;
    expect(group2.parentId).toBe(group1.id);
    const third = groupNodes(second, ['a', 'b'])!;
    const group3 = third.find((node) => node.type === 'group' && node.id !== group1.id && node.id !== group2.id)!;
    expect(group3.parentId).toBe(group2.id);
    expect(groupNodes(third, ['a', 'b'])).toBeNull();
  });

  it('copies group descendants and only internal edges', () => {
    const grouped = groupNodes(nodes, ['a', 'b'])!;
    const group = grouped.find((node) => node.type === 'group')!;
    const copied = copyGroupSelection(grouped, edges, [group.id]);
    expect(copied.nodes.map((node) => node.id)).toEqual(expect.arrayContaining([group.id, 'a', 'b']));
    expect(copied.edges.map((edge) => edge.id)).toEqual(['ab']);
    expect(descendantIds(grouped, group.id).sort()).toEqual(['a', 'b']);
    const collapsed = grouped.map((node) => node.id === group.id ? { ...node, data: { ...node.data, collapsed: true } } : node);
    expect(collapsedAncestorId(collapsed, 'a')).toBe(group.id);
    expect(collapsedAncestorId(collapsed, 'outside')).toBeUndefined();
  });

  it('groups, collapses, expands, and undoes as single history steps', () => {
    useCanvasStore.setState({ nodes, edges, selectedNodeIds: ['a', 'b'] });
    const originalPositions = nodes.map((node) => ({ ...node.position }));
    useCanvasStore.getState().groupSelectedNodes();
    let state = useCanvasStore.getState();
    const groupId = state.nodes.find((node) => node.type === 'group')!.id;
    useCanvasStore.getState().undo();
    expect(useCanvasStore.getState().nodes.map((node) => node.position)).toEqual(originalPositions);
    useCanvasStore.setState({ selectedNodeIds: ['a', 'b'], nodes: nodes.map((node) => ({ ...node, selected: true })) });
    useCanvasStore.getState().groupSelectedNodes();
    const nextGroupId = useCanvasStore.getState().nodes.find((node) => node.type === 'group')!.id;
    useCanvasStore.getState().toggleGroupCollapsed(nextGroupId);
    expect(useCanvasStore.getState().nodes.find((node) => node.id === nextGroupId)?.data.collapsed).toBe(true);
    useCanvasStore.getState().undo();
    expect(useCanvasStore.getState().nodes.find((node) => node.id === nextGroupId)?.data.collapsed).toBeFalsy();
    useCanvasStore.getState().toggleGroupCollapsed(nextGroupId);
    useCanvasStore.getState().toggleGroupCollapsed(nextGroupId);
    expect(useCanvasStore.getState().nodes.find((node) => node.id === nextGroupId)?.data.collapsed).toBe(false);
    expect(useCanvasStore.getState().nodes.find((node) => node.id === nextGroupId)?.width).toBe(useCanvasStore.getState().nodes.find((node) => node.id === nextGroupId)?.data.expandedWidth);
    expect(groupId).toBeTruthy();
    state = useCanvasStore.getState();
    expect(state.edges.map((edge) => [edge.source, edge.target])).toEqual([['a', 'b']]);
  });

  it('round-trips group parent data and connections through project serialization', () => {
    const grouped = groupNodes(nodes, ['a', 'b'])!;
    useCanvasStore.setState({ nodes: grouped, edges });
    const loaded = migrateProject(JSON.parse(buildProjectJSON()));
    expect(loaded.schemaVersion).toBe('2.1');
    expect(loaded.nodes.map((node) => ({ id: node.id, parentId: node.parentId, position: node.position, data: { ...node.data, semantic: undefined } }))).toEqual(grouped.map((node) => ({ id: node.id, parentId: node.parentId, position: node.position, data: { ...node.data, semantic: undefined } })));
    expect(loaded.edges.map(({ id, source, target }) => ({ id, source, target }))).toEqual(edges.map(({ id, source, target }) => ({ id, source, target })));
  });
});

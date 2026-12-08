import { Edge, Node } from '@xyflow/react';
import { EdgeData, NodeData } from '../../types';

const sizeOf = (node: Node<NodeData>) => ({
  width: node.width ?? (typeof node.data.width === 'number' ? node.data.width : 120),
  height: node.height ?? (typeof node.data.height === 'number' ? node.data.height : 72),
});

export function absolutePosition(node: Node<NodeData>, nodes: Node<NodeData>[]): { x: number; y: number } {
  const parent = node.parentId ? nodes.find((candidate) => candidate.id === node.parentId) : undefined;
  if (!parent) return node.position;
  const parentPosition = absolutePosition(parent, nodes);
  return { x: parentPosition.x + node.position.x, y: parentPosition.y + node.position.y };
}

export function groupNodes(nodes: Node<NodeData>[], selectedIds: string[]): Node<NodeData>[] | null {
  const selected = nodes.filter((node) => selectedIds.includes(node.id));
  if (selected.length < 2) return null;
  const selectedSet = new Set(selected.map((node) => node.id));
  const roots = selected.filter((node) => {
    let parentId = node.parentId;
    while (parentId) {
      if (selectedSet.has(parentId)) return false;
      parentId = nodes.find((candidate) => candidate.id === parentId)?.parentId;
    }
    return true;
  });

  const absolute = roots.map((node) => ({ node, position: absolutePosition(node, nodes), size: sizeOf(node) }));
  const minX = Math.min(...absolute.map(({ position }) => position.x));
  const minY = Math.min(...absolute.map(({ position }) => position.y));
  const maxX = Math.max(...absolute.map(({ position, size }) => position.x + size.width));
  const maxY = Math.max(...absolute.map(({ position, size }) => position.y + size.height));
  const id = `group_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const commonParentId = roots.every((node) => node.parentId === roots[0].parentId) ? roots[0].parentId : undefined;
  const commonParent = commonParentId ? nodes.find((node) => node.id === commonParentId) : undefined;
  let parentAncestors = 0;
  let ancestorId = commonParent?.parentId;
  while (ancestorId) { parentAncestors++; ancestorId = nodes.find((node) => node.id === ancestorId)?.parentId; }
  if (commonParent && parentAncestors >= 2) return null;
  const commonParentPosition = commonParent ? absolutePosition(commonParent, nodes) : { x: 0, y: 0 };
  const padding = 24;
  const header = 36;
  const groupAbsolute = { x: minX - padding, y: minY - header - padding };
  const group: Node<NodeData> = {
    id, type: 'group', position: { x: groupAbsolute.x - commonParentPosition.x, y: groupAbsolute.y - commonParentPosition.y },
    ...(commonParentId ? { parentId: commonParentId, extent: 'parent' as const } : {}),
    width: maxX - minX + padding * 2, height: maxY - minY + header + padding * 2,
    selected: true,
    data: { title: 'Group', description: '', parameters: [], width: maxX - minX + padding * 2, height: maxY - minY + header + padding * 2, groupSchemaVersion: 1 },
  };
  const replacements = new Map(absolute.map(({ node, position }) => [node.id, {
    ...node,
    parentId: id,
    extent: 'parent' as const,
    position: { x: position.x - groupAbsolute.x, y: position.y - groupAbsolute.y },
    selected: false,
  }]));
  const children = nodes.map((node) => replacements.get(node.id) ?? node);
  const insertAt = Math.min(...roots.map((node) => nodes.findIndex((candidate) => candidate.id === node.id)));
  children.splice(insertAt, 0, group);
  return children;
}

export function ungroupNodes(nodes: Node<NodeData>[], groupIds: string[]): Node<NodeData>[] {
  const groups = new Set(groupIds);
  return nodes.filter((node) => !groups.has(node.id)).map((node) => {
    if (!node.parentId || !groups.has(node.parentId)) return node;
    const position = absolutePosition(node, nodes);
    const { parentId: _parentId, extent: _extent, ...rest } = node;
    return { ...rest, position };
  });
}

export function descendantIds(nodes: Node<NodeData>[], groupId: string): string[] {
  const result: string[] = [];
  const pending = [groupId];
  while (pending.length) {
    const parent = pending.pop()!;
    for (const node of nodes) if (node.parentId === parent) { result.push(node.id); pending.push(node.id); }
  }
  return result;
}

export function collapsedAncestorId(nodes: Node<NodeData>[], nodeId: string): string | undefined {
  let node = nodes.find((candidate) => candidate.id === nodeId);
  while (node?.parentId) {
    node = nodes.find((candidate) => candidate.id === node?.parentId);
    if (node?.type === 'group' && node.data.collapsed) return node.id;
  }
  return undefined;
}

export function copyGroupSelection(nodes: Node<NodeData>[], edges: Edge<EdgeData>[], selectedIds: string[]) {
  const ids = new Set(selectedIds);
  for (const node of nodes) if (ids.has(node.id) && node.type === 'group') descendantIds(nodes, node.id).forEach((id) => ids.add(id));
  const copiedNodes = nodes.filter((node) => ids.has(node.id));
  const copiedEdges = edges.filter((edge) => ids.has(edge.source) && ids.has(edge.target));
  return { nodes: copiedNodes, edges: copiedEdges };
}

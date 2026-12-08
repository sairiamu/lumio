import { Edge, Node } from '@xyflow/react';
import { NodeData, EdgeData } from '../types';
import primitiveTokens from '../design/tokens/primitive.json';

export type SmartLayoutMode = 'tidy' | 'full';
export type SmartLayoutDirection = 'LR' | 'TB' | 'AUTO';
export interface SmartLayoutOptions {
  mode?: SmartLayoutMode;
  direction?: SmartLayoutDirection;
  selectedIds?: string[];
  cancelled?: () => boolean;
  onProgress?: (progress: number) => void;
}

type ElkShape = { id: string; x?: number; y?: number; width?: number; height?: number; children?: ElkShape[]; layoutOptions?: Record<string, string> };
type ElkGraph = ElkShape & { edges: { id: string; sources: string[]; targets: string[] }[] };
type ElkResult = ElkShape & { children?: ElkResult[]; edges?: { id: string; sections?: { bendPoints?: { x: number; y: number }[] }[] }[] };
export interface SmartLayoutResult { nodes: Node<NodeData>[]; edges: Edge<EdgeData>[] }

export const animateLayoutNodes = (nodes: Node<NodeData>[]) => nodes.map((node) => ({ ...node, className: `${node.className ?? ''} layout-animate`.trim() }));
export const clearLayoutAnimation = (nodes: Node<NodeData>[]) => nodes.map((node) => ({ ...node, className: (node.className ?? '').replace(/\blayout-animate\b/g, '').trim() }));

let elkInstance: import('elkjs/lib/elk-api').ELK | null = null;

async function getLayoutEngine() {
  if (elkInstance) return elkInstance;
  const { default: ELK } = await import('elkjs/lib/elk-api.js');
  if (typeof Worker !== 'undefined') {
    const { default: workerUrl } = await import('elkjs/lib/elk-worker.min.js?url');
    elkInstance = new ELK({ workerUrl });
  } else {
    const fakeWorkerModule = await import('elkjs/lib/elk-worker.min.js') as unknown as { Worker: new () => Worker };
    elkInstance = new ELK({ workerFactory: () => new fakeWorkerModule.Worker() });
  }
  return elkInstance;
}

const spacingToken = (key: keyof typeof primitiveTokens.spacing) => Number.parseFloat(primitiveTokens.spacing[key].$value);
const NODE_GAP = spacingToken('6');
const GROUP_PADDING = spacingToken('8') + spacingToken('2');
const dimension = (node: Node<NodeData>, axis: 'width' | 'height') =>
  node[axis] ?? node.measured?.[axis] ?? (axis === 'width' ? 150 : 80);

function createGraph(nodes: Node<NodeData>[], edges: Edge<EdgeData>[], options: SmartLayoutOptions): ElkGraph {
  const nodeMap = new Map(nodes.map((node) => [node.id, node]));
  const collapsedOwner = (nodeId: string) => {
    let current = nodeMap.get(nodeId);
    while (current?.parentId) {
      current = nodeMap.get(current.parentId);
      if (current?.type === 'group' && current.data.collapsed) return current.id;
    }
    return nodeId;
  };
  const children = new Map<string | undefined, Node<NodeData>[]>();
  for (const node of [...nodes].sort((a, b) => a.id.localeCompare(b.id))) {
    const parentId = node.parentId && nodeMap.has(node.parentId) ? node.parentId : undefined;
    children.set(parentId, [...(children.get(parentId) ?? []), node]);
  }
  const buildNode = (node: Node<NodeData>): ElkShape => {
    const isGroup = node.type === 'group';
    const isCollapsed = isGroup && node.data.collapsed === true;
    const childNodes = isCollapsed ? [] : (children.get(node.id) ?? []).map(buildNode);
    const result: ElkShape = {
      id: node.id,
      ...(!isGroup || isCollapsed || childNodes.length === 0 ? { width: dimension(node, 'width'), height: dimension(node, 'height') } : {}),
      ...(options.mode === 'tidy' ? { x: node.position.x, y: node.position.y } : {}),
      ...(childNodes.length ? { children: childNodes } : {}),
      ...(isGroup ? { layoutOptions: { 'elk.padding': `[top=${GROUP_PADDING + spacingToken('2')},left=${GROUP_PADDING},bottom=${GROUP_PADDING},right=${GROUP_PADDING}]`, 'elk.nodeSize.constraints': 'MINIMUM_SIZE' } } : {}),
    };
    return result;
  };
  return {
    id: 'root',
    layoutOptions: {
      'elk.algorithm': 'layered',
      'elk.direction': options.direction === 'TB' ? 'DOWN' : 'RIGHT',
      'elk.edgeRouting': 'ORTHOGONAL',
      'elk.hierarchyHandling': 'INCLUDE_CHILDREN',
      'elk.spacing.nodeNode': String(NODE_GAP),
      'elk.layered.spacing.nodeNodeBetweenLayers': String(NODE_GAP * 2),
      'elk.layered.crossingMinimization.strategy': 'LAYER_SWEEP',
      'elk.layered.crossingMinimization.forceNodeModelOrder': 'true',
      ...(options.mode === 'tidy' ? { 'elk.layered.nodePlacement.strategy': 'INTERACTIVE' } : {}),
    },
    children: (children.get(undefined) ?? []).filter((node) => !node.parentId || nodeMap.has(node.parentId)).map(buildNode),
    edges: edges.filter((edge) => nodeMap.has(edge.source) && nodeMap.has(edge.target) && collapsedOwner(edge.source) !== collapsedOwner(edge.target))
      .sort((a, b) => a.id.localeCompare(b.id)).map((edge) => ({ id: edge.id, sources: [collapsedOwner(edge.source)], targets: [collapsedOwner(edge.target)] })),
  };
}

function flattenResult(result: ElkResult, x = 0, y = 0, into = new Map<string, { x: number; y: number; width?: number; height?: number }>()): typeof into {
  for (const child of result.children ?? []) {
    const absoluteX = x + (child.x ?? 0);
    const absoluteY = y + (child.y ?? 0);
    into.set(child.id, { x: absoluteX, y: absoluteY, width: child.width, height: child.height });
    flattenResult(child, absoluteX, absoluteY, into);
  }
  return into;
}

function overlaps(a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }) {
  return a.x < b.x + b.width + NODE_GAP && a.x + a.width + NODE_GAP > b.x && a.y < b.y + b.height + NODE_GAP && a.y + a.height + NODE_GAP > b.y;
}

function moveTree(rootId: string, dx: number, dy: number, nodes: Node<NodeData>[], positions: Map<string, { x: number; y: number; width?: number; height?: number }>) {
  const map = new Map(nodes.map((node) => [node.id, node]));
  for (const node of nodes) {
    if (node.id !== rootId && !hasAncestor(node, rootId, map)) continue;
    const point = positions.get(node.id);
    if (point) { point.x += dx; point.y += dy; }
  }
}

function hasAncestor(node: Node<NodeData>, candidateId: string, nodeMap: Map<string, Node<NodeData>>) {
  let parentId = node.parentId;
  while (parentId) {
    if (parentId === candidateId) return true;
    parentId = nodeMap.get(parentId)?.parentId;
  }
  return false;
}

function absolutePositions(nodes: Node<NodeData>[]) {
  const map = new Map(nodes.map((node) => [node.id, node]));
  const absolute = new Map<string, { x: number; y: number }>();
  const visit = (node: Node<NodeData>): { x: number; y: number } => {
    const cached = absolute.get(node.id);
    if (cached) return cached;
    const parent = node.parentId ? map.get(node.parentId) : undefined;
    const parentPoint = parent ? visit(parent) : { x: 0, y: 0 };
    const point = { x: node.position.x + parentPoint.x, y: node.position.y + parentPoint.y };
    absolute.set(node.id, point);
    return point;
  };
  for (const node of nodes) visit(node);
  return absolute;
}

function fixOverlaps(nodes: Node<NodeData>[], positions: Map<string, { x: number; y: number; width?: number; height?: number }>) {
  const nodeMap = new Map(nodes.map((node) => [node.id, node]));
  const ordered = [...nodes].sort((a, b) => a.id.localeCompare(b.id));
  for (let pass = 0; pass < ordered.length * 2; pass++) {
    let changed = false;
    for (let i = 0; i < ordered.length; i++) {
      const a = ordered[i];
      const pa = positions.get(a.id);
      if (!pa) continue;
      for (let j = i + 1; j < ordered.length; j++) {
        const b = ordered[j];
        const pb = positions.get(b.id);
        if (!pb || hasAncestor(a, b.id, nodeMap) || hasAncestor(b, a.id, nodeMap) || a.parentId !== b.parentId) continue;
        const boxA = { x: pa.x, y: pa.y, width: pa.width ?? dimension(a, 'width'), height: pa.height ?? dimension(a, 'height') };
        const boxB = { x: pb.x, y: pb.y, width: pb.width ?? dimension(b, 'width'), height: pb.height ?? dimension(b, 'height') };
        if (overlaps(boxA, boxB)) {
          if (b.data.layoutLocked && !a.data.layoutLocked) moveTree(a.id, boxB.x + boxB.width + NODE_GAP - pa.x, 0, ordered, positions);
          else if (!b.data.layoutLocked) moveTree(b.id, boxA.x + boxA.width + NODE_GAP - pb.x, 0, ordered, positions);
          changed = true;
        }
      }
    }
    if (!changed) break;
  }
}

export async function autoLayout(nodes: Node<NodeData>[], edges: Edge<EdgeData>[], direction: SmartLayoutDirection = 'AUTO', _preset?: string, options: SmartLayoutOptions = {}): Promise<SmartLayoutResult> {
  if (!nodes.length) return { nodes, edges };
  const bounds = nodes.reduce((box, node) => ({ width: Math.max(box.width, node.position.x + dimension(node, 'width')), height: Math.max(box.height, node.position.y + dimension(node, 'height')) }), { width: 0, height: 0 });
  const resolvedDirection = direction === 'AUTO' ? (bounds.height > bounds.width ? 'TB' : 'LR') : direction;
  const request = { ...options, direction: resolvedDirection, mode: options.mode ?? 'tidy' };
  if (request.cancelled?.()) return { nodes, edges };
  request.onProgress?.(0.1);
  const engine = await getLayoutEngine();
  const calculation = engine.layout(createGraph(nodes, edges, request) as ElkGraph) as Promise<ElkResult>;
  let cancelPoll: number | undefined;
  const cancellation = new Promise<ElkResult>((resolve) => {
    if (!request.cancelled) return;
    cancelPoll = window.setInterval(() => {
      if (request.cancelled?.()) {
        if (cancelPoll !== undefined) window.clearInterval(cancelPoll);
        engine.terminateWorker();
        elkInstance = null;
        resolve({ id: 'root', children: [] });
      }
    }, 50);
  });
  const result = request.cancelled ? await Promise.race([calculation, cancellation]) : await calculation;
  if (cancelPoll !== undefined) window.clearInterval(cancelPoll);
  if (request.cancelled?.()) return { nodes, edges };
  request.onProgress?.(0.85);
  const positions = flattenResult(result);
  const selected = request.selectedIds?.length ? new Set(request.selectedIds) : null;
  const absoluteBefore = absolutePositions(nodes);
  const nodeMap = new Map(nodes.map((node) => [node.id, node]));
  const isLocked = (node: Node<NodeData>) => node.data.layoutLocked === true || (() => {
    let parentId = node.parentId;
    while (parentId) {
      if (nodeMap.get(parentId)?.data.layoutLocked) return true;
      parentId = nodeMap.get(parentId)?.parentId;
    }
    return false;
  })();
  if (selected) {
    for (const node of nodes) if ([...selected].some((id) => hasAncestor(node, id, nodeMap))) selected.add(node.id);
    const selectedNodes = nodes.filter((node) => selected.has(node.id));
    const oldLeft = Math.min(...selectedNodes.map((node) => absoluteBefore.get(node.id)!.x));
    const oldTop = Math.min(...selectedNodes.map((node) => absoluteBefore.get(node.id)!.y));
    const newLeft = Math.min(...selectedNodes.map((node) => positions.get(node.id)?.x ?? node.position.x));
    const newTop = Math.min(...selectedNodes.map((node) => positions.get(node.id)?.y ?? node.position.y));
    for (const node of selectedNodes) {
      const point = positions.get(node.id);
      if (point) { point.x += oldLeft - newLeft; point.y += oldTop - newTop; }
    }
  }
  for (const node of nodes) if (isLocked(node)) positions.set(node.id, { ...absoluteBefore.get(node.id)! });
  const nodesToFix = (selected ? nodes.filter((node) => selected.has(node.id)) : nodes).map((node) => ({ ...node, data: { ...node.data, layoutLocked: isLocked(node) } }));
  for (const group of nodes.filter((node) => node.type === 'group' && !node.data.collapsed)) {
    const groupPoint = positions.get(group.id);
    if (!groupPoint) continue;
    const directChildren = nodes.filter((node) => node.parentId === group.id && positions.has(node.id));
    const minX = Math.min(0, ...directChildren.map((node) => positions.get(node.id)!.x - groupPoint.x));
    const minY = Math.min(0, ...directChildren.map((node) => positions.get(node.id)!.y - groupPoint.y));
    const maxX = Math.max(0, ...directChildren.map((node) => positions.get(node.id)!.x - groupPoint.x + (positions.get(node.id)!.width ?? dimension(node, 'width'))));
    const maxY = Math.max(0, ...directChildren.map((node) => positions.get(node.id)!.y - groupPoint.y + (positions.get(node.id)!.height ?? dimension(node, 'height'))));
    if (minX < GROUP_PADDING) for (const child of directChildren) moveTree(child.id, GROUP_PADDING - minX, 0, nodes, positions);
    if (minY < GROUP_PADDING + spacingToken('2')) for (const child of directChildren) moveTree(child.id, 0, GROUP_PADDING + spacingToken('2') - minY, nodes, positions);
    groupPoint.width = Math.max(groupPoint.width ?? dimension(group, 'width'), maxX + GROUP_PADDING - Math.min(0, minX));
    groupPoint.height = Math.max(groupPoint.height ?? dimension(group, 'height'), maxY + GROUP_PADDING - Math.min(0, minY));
  }
  fixOverlaps(nodesToFix, positions);
  request.onProgress?.(1);
  const updatedNodes = nodes.map((node) => {
    const point = positions.get(node.id);
    if (!point || (selected && !selected.has(node.id))) return node;
    const parent = node.parentId ? (selected?.has(node.parentId) ? positions.get(node.parentId) : absoluteBefore.get(node.parentId)) : undefined;
    return { ...node, position: { x: point.x - (parent?.x ?? 0), y: point.y - (parent?.y ?? 0) }, ...(node.type === 'group' && !node.data.collapsed && point.width && point.height ? { width: point.width, height: point.height } : {}) };
  });
  const resultEdges = edges.map((edge) => {
    if (selected) {
      const touchesSelection = selected.has(edge.source) || selected.has(edge.target);
      if (!touchesSelection) return edge;
      const data = { ...edge.data } as EdgeData;
      delete data.layoutRoute;
      return { ...edge, data };
    }
    const route = result.edges?.find((item) => item.id === edge.id)?.sections?.flatMap((section) => section.bendPoints ?? []);
    const data = { ...edge.data } as EdgeData;
    if (route?.length) data.layoutRoute = { points: route };
    else delete data.layoutRoute;
    return { ...edge, data };
  });
  return { nodes: updatedNodes, edges: resultEdges };
}

export const autoLayoutSelected = (nodes: Node<NodeData>[], edges: Edge<EdgeData>[], selectedIds: string[], direction: SmartLayoutDirection = 'AUTO', preset?: string, options: Omit<SmartLayoutOptions, 'selectedIds'> = {}) =>
  autoLayout(nodes, edges, direction, preset, { ...options, selectedIds });

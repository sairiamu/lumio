import { Edge, Node } from '@xyflow/react';
import { CanvasState, EdgeData, NodeData } from '../../types';
import { migrateArchitectureModel } from '../architecture/migration';
import { ProjectDesign, ProjectLayout, ProjectManifest, ProjectModel, ParseResult, NodeLayout, EdgeLayout } from './types';
import { parseDesign, parseLayout, parseManifest, parseStackSpec } from './validation';

const nodeLayoutData = new Set(['clayColor', 'strokeColor', 'strokeWidth', 'strokeStyle', 'fontSize', 'fontWeight', 'textColor', 'showFrame', 'cardHeaderColor', 'fontFamily', 'textAlign', 'groupFill', 'groupStroke', 'groupOpacity', 'opacity', 'clayColorOverride', 'viewMode', 'expandedWidth', 'expandedHeight']);
const edgeLayoutData = new Set(['strokeColor', 'strokeWidth', 'strokeStyle', 'animated', 'lineEnd', 'lineStart', 'pathType', 'animationType', 'animationSpeed', 'animationColor', 'layoutRoute']);
const volatileNode = new Set(['selected', 'dragging', 'resizing', 'measured', 'internals', 'positionAbsolute', 'width', 'height']);
const volatileEdge = new Set(['selected']);
const omit = (source: Record<string, unknown>, keys: Set<string>) => Object.fromEntries(Object.entries(source).filter(([key]) => !keys.has(key)));

export function splitModel(canvasState: Partial<CanvasState> & { nodes: Node<NodeData>[]; edges: Edge<EdgeData>[]; components?: unknown; connections?: unknown; schemaVersion?: unknown; metadata?: CanvasState['projectMetadata'] }): { design: ProjectDesign; layout: ProjectLayout } {
  const nodes: Record<string, NodeLayout> = {};
  const edges: Record<string, EdgeLayout> = {};
  const components = canvasState.nodes.map((node) => {
    const { position = { x: 0, y: 0 }, ...rest } = node;
    const { data = {} as NodeData, ...fields } = rest;
    const layoutData = Object.fromEntries(Object.entries(data).filter(([key]) => nodeLayoutData.has(key)));
    nodes[node.id] = { position, ...(node.width !== undefined ? { width: node.width } : {}), ...(node.height !== undefined ? { height: node.height } : {}), ...(node.style ? { style: node.style as Record<string, unknown> } : {}), ...(Object.keys(layoutData).length ? { data: layoutData } : {}) };
    return { ...omit(fields as Record<string, unknown>, volatileNode), id: node.id, data: omit(data as Record<string, unknown>, nodeLayoutData) } as Node<NodeData>;
  });
  const connections = canvasState.edges.map((edge) => {
    const { data = {} as EdgeData, ...fields } = edge;
    const layoutData = Object.fromEntries(Object.entries(data).filter(([key]) => edgeLayoutData.has(key)));
    const rootVisual = Object.fromEntries(Object.entries(fields as Record<string, unknown>).filter(([key]) => edgeLayoutData.has(key)));
    edges[edge.id] = { ...(edge.sourceHandle !== undefined ? { sourceHandle: edge.sourceHandle } : {}), ...(edge.targetHandle !== undefined ? { targetHandle: edge.targetHandle } : {}), ...(data.pathType ? { pathType: data.pathType } : {}), ...(data.layoutRoute ? { layoutRoute: data.layoutRoute } : {}), ...(Object.keys(layoutData).length ? { data: layoutData } : {}), ...(Object.keys(rootVisual).length ? { root: rootVisual } : {}) };
    const designData = omit(data as Record<string, unknown>, edgeLayoutData);
    return { ...omit(fields as Record<string, unknown>, new Set([...volatileEdge, ...edgeLayoutData])), ...(edge.data !== undefined || Object.keys(designData).length ? { data: designData } : {}) } as Edge<EdgeData>;
  });
  const { nodes: _nodes, edges: _edges, components: _components, connections: _connections, schemaVersion: _schemaVersion, metadata: modelMetadata, freehandStrokes = [], shapeStyle, gridStyle = 'lines', defaultPathType = 'bezier', projectMetadata, selectedNodeIds: _sn, selectedEdgeIds: _se, canvasMode: _mode, penColor: _pc, penWidth: _pw, isGridEnabled: _grid, preferredDefaultPathType: _pdt, zoomLevel: _zoom, trackedNodeId: _tracked, projectName: _name, projectPath: _path, isDirty: _dirty, alignmentGuides: _guides, searchQuery: _query, searchResults: _results, expandedNodeId: _expanded, animationsEnabled: _animations, pulsingNodeId: _pulse, presentationLayout, isPresenting: _isPresenting, presentationIndex: _presentationIndex, playbackStep: _playbackStep, playbackDescription: _playbackDescription, presentation, ...stateExtras } = canvasState;
  const { cloudExtensions, simulationConfig, ...designExtras } = stateExtras as Record<string, unknown>;
  const design: ProjectDesign = { ...designExtras, schemaVersion: '3.0', metadata: projectMetadata ?? modelMetadata ?? {}, components, connections, ...(cloudExtensions !== undefined ? { cloudExtensions: cloudExtensions as ProjectDesign['cloudExtensions'] } : {}), ...(simulationConfig !== undefined ? { simulationConfig: simulationConfig as ProjectDesign['simulationConfig'] } : {}), ...(presentation !== undefined ? { presentation } : {}) };
  const livePresentation = presentationLayout ? { ...presentationLayout, nodeOrder: presentationLayout.nodeOrder.filter((id) => canvasState.nodes.some((node) => node.id === id)) } : undefined;
  const layout = { schemaVersion: '1.0' as const, nodes, edges, freehandStrokes, shapeStyle: shapeStyle ?? { fill: 'var(--surface-raised)', stroke: 'var(--border-control)', strokeWidth: 2, fontSize: 13, fontFamily: 'JetBrains Mono', opacity: 1 }, gridStyle, defaultPathType, ...(livePresentation ? { presentation: livePresentation } : {}) } as ProjectLayout;
  return { design, layout };
}

function deterministicPosition(id: string): { x: number; y: number } {
  let hash = 2166136261;
  for (const char of id) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return { x: (hash >>> 0) % 1200, y: ((hash >>> 12) >>> 0) % 800 };
}

export function joinModel(design: ProjectDesign, layout: ProjectLayout): { model: ProjectModel; warnings: string[] } {
  const warnings: string[] = [];
  const nodeIds = new Set(design.components.map((item) => item.id));
  const edgeIds = new Set(design.connections.map((item) => item.id));
  for (const id of Object.keys(layout.nodes)) if (!nodeIds.has(id)) warnings.push(`Ignored layout for missing node "${id}".`);
  for (const id of Object.keys(layout.edges)) if (!edgeIds.has(id)) warnings.push(`Ignored layout for missing edge "${id}".`);
  const nodes = design.components.map((node) => {
    const entry = layout.nodes[node.id];
    if (!entry) warnings.push(`Node "${node.id}" has no layout; generated a deterministic position.`);
    const { data: visual = {}, ...entryFields } = entry ?? { position: deterministicPosition(node.id) };
    return { ...node, ...Object.fromEntries(Object.entries(entryFields).filter(([key]) => key !== 'position')), position: entry?.position ?? deterministicPosition(node.id), data: { ...node.data, ...visual } } as Node<NodeData>;
  });
  const edges = design.connections.map((edge) => {
    const entry = layout.edges[edge.id];
    const { data: visual = {}, root = {}, ...entryFields } = entry ?? {};
    const data = { ...edge.data, ...visual };
    return { ...edge, ...root, ...Object.fromEntries(Object.entries(entryFields).filter(([key]) => ['sourceHandle', 'targetHandle'].includes(key))), ...(edge.data || Object.keys(visual).length ? { data } : {}) } as Edge<EdgeData>;
  });
  const presentationLayout = layout.presentation ? { ...layout.presentation, nodeOrder: layout.presentation.nodeOrder.filter((id) => nodeIds.has(id)) } : undefined;
  return { model: { ...design, nodes, edges, freehandStrokes: layout.freehandStrokes, shapeStyle: layout.shapeStyle, gridStyle: layout.gridStyle, defaultPathType: layout.defaultPathType, ...(presentationLayout ? { presentationLayout } : {}) }, warnings };
}

export function serialize(value: unknown): string {
  const normalize = (v: unknown): unknown => Array.isArray(v) ? v.map(normalize) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((key) => [key, normalize((v as Record<string, unknown>)[key])])) : v;
  return `${JSON.stringify(normalize(value), null, 2)}\n`;
}

export function createManifest(input: Partial<ProjectManifest> & { name: string; projectId?: string }): ProjectManifest {
  const now = new Date().toISOString();
  const { projectId, ...extras } = input;
  const rest = Object.fromEntries(Object.entries(extras).filter(([, value]) => value !== undefined));
  return { ...rest, format: 'lumio-project', formatVersion: '1.0', projectId: projectId ?? globalThis.crypto.randomUUID(), name: input.name, description: input.description ?? '', tags: input.tags ?? [], createdAt: input.createdAt ?? now, updatedAt: input.updatedAt ?? now, createdWith: input.createdWith ?? 'Lumio', files: input.files ?? { design: 'design.json', layout: 'layout.json', about: 'about.md' } };
}

export { parseManifest, parseDesign, parseLayout, parseStackSpec };
export { liveStepReferences, suggestPresentationOrder } from './presentation';

/** Converts legacy architecture documents through the one canonical migration path. */
export function parseLegacyDesign(input: unknown): ParseResult<ProjectDesign> {
  const migrated = migrateArchitectureModel(input);
  return { ok: true, value: { schemaVersion: '3.0', metadata: migrated.metadata, components: migrated.nodes, connections: migrated.edges, cloudExtensions: migrated.cloudExtensions, simulationConfig: migrated.simulationConfig, legacy: Object.fromEntries(Object.entries(migrated).filter(([key]) => !['schemaVersion', 'metadata', 'nodes', 'edges', 'cloudExtensions', 'simulationConfig'].includes(key))) } };
}

/** Migrates an old combined file, then separates it into the new documents. */
export function migrateLegacyProject(input: unknown): { design: ProjectDesign; layout: ProjectLayout } {
  const migrated = migrateArchitectureModel(input);
  return splitModel({
    nodes: migrated.nodes,
    edges: migrated.edges,
    freehandStrokes: migrated.freehandStrokes,
    gridStyle: migrated.gridStyle,
    defaultPathType: migrated.defaultPathType,
    projectMetadata: migrated.metadata,
    cloudExtensions: migrated.cloudExtensions,
    simulationConfig: migrated.simulationConfig,
  } as never);
}

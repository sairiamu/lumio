import { Node, Edge } from '@xyflow/react';
import { NodeSemantic, EdgeSemantic } from './semantic';

export type CanvasMode = 'diagram' | 'freehand';

export type ToolType = 'select' | 'rect' | 'circle' | 'diamond' | 'text' | 'card' | 'draw' | 'eraser' | 'place' | 'basic-shape';

export interface ShapeStyle {
  fill: string;
  stroke: string;
  strokeWidth: number;
  fontSize: number;
  fontFamily: string;
  opacity: number;
}

export interface Stroke {
  id: string;
  points: { x: number; y: number }[];
  color: string;
  width: number;
  opacity: number;
}

export interface NodeParameter {
  key: string;
  value: string;
}

export interface ShapeLibraryItem {
  id: string;
  label: string;
  lucideIcon: string;
  shapeType: string;
  defaultSemantic?: NodeSemantic;
}

export interface ShapeCategory {
  id: string;
  label: string;
  icon: string;
  shapes: ShapeLibraryItem[];
}

export interface NodeData extends Record<string, unknown> {
  title: string
  parameters: NodeParameter[]
  description: string
  content?: string
  viewMode?: 'compact' | 'expanded'
  cardMode?: 'simple' | 'document' | 'mixed'
  cardIcon?: string
  accentColor?: string
  clayColor?: string
  strokeColor?: string
  strokeWidth?: number
  strokeStyle?: 'solid' | 'dashed' | 'dotted'
  shapeType?: string
  label?: string
  fontSize?: number
  fontWeight?: number
  textColor?: string
  showFrame?: boolean
  shapeLibraryIcon?: boolean
  cardHeaderColor?: string
  fontFamily?: string
  textAlign?: 'left' | 'center' | 'right'
  collapsed?: boolean
  groupFill?: string
  groupStroke?: string
  groupOpacity?: number
  groupSchemaVersion?: number
  layoutLocked?: boolean
  expandedWidth?: number
  expandedHeight?: number
  opacity?: number
  clayColorOverride?: string
  semantic?: NodeSemantic
  catalogId?: string
  presentationOrderBadge?: number;
}

export const defaultNodeData: NodeData = {
  title: '',
  parameters: [],
  description: '',
  content: '',
  viewMode: 'compact',
  semantic: {
    category: 'generic',
    metadata: {}
  }
}

export interface EdgeData extends Record<string, unknown> {
  label?: string;
  strokeColor: string;
  strokeWidth: number;
  strokeStyle: 'solid' | 'dashed' | 'dotted';
  animated: boolean;
  lineEnd: 'none' | 'arrow' | 'circle'; // Arrowheads/Jointers
  lineStart: 'none' | 'arrow' | 'circle';
  pathType: EdgePathType;
  animationType?: 'none' | 'flow' | 'pulse' | 'dash-march' | 'signal';
  animationSpeed?: 'slow' | 'normal' | 'fast';
  animationColor?: string;
  semantic?: EdgeSemantic;
  layoutRoute?: { points: { x: number; y: number }[] };
}

export type EdgePathType = 'default' | 'bezier' | 'smooth' | 'step' | 'straight' | 'smoothstep';

export interface ProjectMetadata {
  description?: string;
  tags?: string[];
  semanticVersion?: string;
  createdWith?: string;
  [key: string]: unknown;
}

export type PresentationBackgroundPreset = 'white' | 'light-grey' | 'dark' | 'brand-blue' | 'custom';
export interface PresentationLayout {
  schemaVersion: '1.0';
  nodeOrder: string[];
  background: { preset: PresentationBackgroundPreset; customColor?: string };
  backgroundDesignVisibility?: number;
}

export interface PresentationStep {
  id: string;
  nodeIds: string[];
  edgeIds: string[];
  title: string;
  note?: string;
  durationSeconds: number;
}

export interface CanvasState {
  presentationLayout?: PresentationLayout;
  isPresenting?: boolean;
  presentationIndex?: number;
  presentation?: { schemaVersion: '1.0'; steps: PresentationStep[] };
  playbackStep?: PresentationStep | null;
  playbackDescription?: string;
  nodes: Node<NodeData>[];
  edges: Edge<EdgeData>[];
  selectedNodeIds: string[];
  selectedEdgeIds: string[];
  canvasMode: CanvasMode;
  shapeStyle: ShapeStyle;
  freehandStrokes: Stroke[];
  penColor: string;
  penWidth: number;
  isGridEnabled: boolean;
  gridStyle: 'lines' | 'plain';
  defaultPathType: EdgePathType;
  preferredDefaultPathType: EdgePathType;
  zoomLevel: number;
  trackedNodeId: string | null;
  projectName: string;
  projectPath: string | null;
  projectMetadata: ProjectMetadata;
  isDirty: boolean;
  alignmentGuides: { x?: number; y?: number };
  searchQuery: string;
  searchResults: string[];
  expandedNodeId: string | null;
  animationsEnabled: boolean;
  pulsingNodeId: string | null;
}

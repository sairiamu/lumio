import { Edge, Node } from '@xyflow/react';
import { EdgeData, EdgePathType, NodeData, PresentationLayout, PresentationStep, ProjectMetadata, ShapeStyle, Stroke } from '../../types';
import { CloudExtension, SimulationConfig } from '../architecture/types';
export type { PresentationStep } from '../../types';

export interface ProjectManifest {
  format: 'lumio-project';
  formatVersion: '1.0';
  projectId: string;
  name: string;
  description: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  createdWith: string;
  files: { design: string; layout: string; about: string };
  [key: string]: unknown;
}

export interface ProjectDesign {
  schemaVersion: '3.0';
  metadata: ProjectMetadata;
  components: Node<NodeData>[];
  connections: Edge<EdgeData>[];
  cloudExtensions?: Record<string, CloudExtension>;
  simulationConfig?: SimulationConfig;
  presentation?: { schemaVersion: '1.0'; steps: PresentationStep[] };
  [key: string]: unknown;
}


export interface NodeLayout {
  position: { x: number; y: number };
  width?: number;
  height?: number;
  style?: Record<string, unknown>;
  data?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface EdgeLayout {
  sourceHandle?: string | null;
  targetHandle?: string | null;
  pathType?: EdgePathType;
  layoutRoute?: { points: { x: number; y: number }[] };
  data?: Record<string, unknown>;
  root?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface ProjectLayout {
  schemaVersion: '1.0';
  nodes: Record<string, NodeLayout>;
  edges: Record<string, EdgeLayout>;
  freehandStrokes: Stroke[];
  shapeStyle: ShapeStyle;
  gridStyle: 'lines' | 'plain';
  defaultPathType: EdgePathType;
  viewport?: { x: number; y: number; zoom: number };
  presentation?: PresentationLayout;
  [key: string]: unknown;
}

export interface ProjectModel extends ProjectDesign {
  nodes: Node<NodeData>[];
  edges: Edge<EdgeData>[];
  freehandStrokes: Stroke[];
  shapeStyle: ShapeStyle;
  gridStyle: 'lines' | 'plain';
  defaultPathType: EdgePathType;
  presentationLayout?: PresentationLayout;
  presentation?: { schemaVersion: '1.0'; steps: PresentationStep[] };
}

export interface StackSpec {
  schemaVersion: '1.0';
  languages: StackReference[];
  frameworks: StackReference[];
  datastores: StackReference[];
  infrastructure: StackReference[];
  notes: string;
  [key: string]: unknown;
}

export interface StackReference {
  nodeId: string;
  name?: string;
  version?: string;
  notes?: string;
  [key: string]: unknown;
}

export interface ParseIssue { code: string; path: string; message: string }
export type ParseResult<T> = { ok: true; value: T; warnings?: string[] } | { ok: false; errors: ParseIssue[] };

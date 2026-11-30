import { Node, Edge } from '@xyflow/react';
import { NodeData, EdgeData, ProjectMetadata, Stroke } from '../../types';

export interface CloudExtension {
  provider?: 'aws' | 'azure' | 'gcp' | 'kubernetes' | 'generic';
  region?: string;
  instanceType?: string;
  scaling?: { min: number; max: number };
}

export interface SimulationConfig {
  enabled: boolean;
  trafficLoadRPS?: number;
  failureMode?: 'none' | 'random_node_drop' | 'latency_spike';
}

export interface ArchitectureModelV2 {
  schemaVersion: '2.0';
  metadata: ProjectMetadata;
  nodes: Node<NodeData>[];
  edges: Edge<EdgeData>[];
  freehandStrokes: Stroke[];
  cloudExtensions?: Record<string, CloudExtension>;
  simulationConfig?: SimulationConfig;
  projectType?: 'elemental-sketch' | 'electrical';
}

export type ArchitectureModel = ArchitectureModelV2;

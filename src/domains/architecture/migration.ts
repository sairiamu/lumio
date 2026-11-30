import { ArchitectureModel, ArchitectureModelV2 } from './types';
import { Node, Edge } from '@xyflow/react';
import { NodeData, EdgeData, ProjectMetadata, Stroke } from '../../types';

export interface LegacyProjectFile {
  schemaVersion?: string;
  version?: string;
  projectName?: string;
  name?: string;
  metadata?: ProjectMetadata;
  nodes?: Node<NodeData>[];
  edges?: Edge<EdgeData>[];
  freehandStrokes?: Stroke[];
  projectType?: 'elemental-sketch' | 'electrical';
  [key: string]: unknown;
}

/**
 * Migrates any legacy Lumio project file (.lumio.json) to the canonical ArchitectureModel v2.0
 */
export function migrateArchitectureModel(raw: unknown): ArchitectureModel {
  if (!raw || typeof raw !== 'object') {
    return createDefaultArchitectureModel();
  }

  const file = raw as LegacyProjectFile;
  const schemaVersion = file.schemaVersion || file.version || '1.0';

  if (schemaVersion === '2.0') {
    return file as ArchitectureModelV2;
  }

  // Migration from v1.x
  const nodes = Array.isArray(file.nodes) ? file.nodes : [];
  const edges = Array.isArray(file.edges) ? file.edges : [];
  const freehandStrokes = Array.isArray(file.freehandStrokes) ? file.freehandStrokes : [];
  const projectName = file.projectName || file.name || 'Imported Project';
  const projectType = file.projectType || 'elemental-sketch';

  const metadata: ProjectMetadata = file.metadata || {
    description: '',
    tags: [],
    semanticVersion: '2.0',
    createdWith: 'Lumio Modular Engineering Studio',
  };

  return {
    schemaVersion: '2.0',
    metadata: {
      ...metadata,
      semanticVersion: '2.0',
    },
    nodes,
    edges,
    freehandStrokes,
    projectType,
    cloudExtensions: {},
    simulationConfig: {
      enabled: false,
      trafficLoadRPS: 100,
      failureMode: 'none',
    },
  };
}

export function createDefaultArchitectureModel(name = 'Untitled Project'): ArchitectureModel {
  return {
    schemaVersion: '2.0',
    metadata: {
      description: '',
      tags: [],
      semanticVersion: '2.0',
      createdWith: 'Lumio Modular Engineering Studio',
    },
    nodes: [],
    edges: [],
    freehandStrokes: [],
    projectType: 'elemental-sketch',
    cloudExtensions: {},
    simulationConfig: {
      enabled: false,
      trafficLoadRPS: 100,
      failureMode: 'none',
    },
  };
}

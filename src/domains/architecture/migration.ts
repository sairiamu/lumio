import { ArchitectureModel, ArchitectureModelV2 } from './types';
import { Node, Edge } from '@xyflow/react';
import { NodeData, EdgeData, EdgePathType, ProjectMetadata, Stroke } from '../../types';

export interface LegacyProjectFile {
  schemaVersion?: string;
  version?: string;
  projectName?: string;
  name?: string;
  metadata?: ProjectMetadata;
  nodes?: Node<NodeData>[];
  edges?: Edge<EdgeData>[];
  freehandStrokes?: Stroke[];
  projectType?: string;
  gridStyle?: string;
  defaultPathType?: string;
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

  if (schemaVersion === '2.1') {
    const { projectType: _, ...rest } = file as any;
    return { ...rest, gridStyle: normalizeGridStyle(file.gridStyle), defaultPathType: normalizePathType(file.defaultPathType) } as ArchitectureModelV2;
  }

  if (schemaVersion === '2.0') {
    const { projectType: _, ...rest } = file as any;
    return { ...rest, schemaVersion: '2.1', gridStyle: normalizeGridStyle(file.gridStyle), defaultPathType: normalizePathType(file.defaultPathType) } as ArchitectureModelV2;
  }

  // Migration from v1.x
  const nodes = Array.isArray(file.nodes) ? file.nodes : [];
  const edges = Array.isArray(file.edges) ? file.edges : [];
  const freehandStrokes = Array.isArray(file.freehandStrokes) ? file.freehandStrokes : [];

  const metadata: ProjectMetadata = file.metadata || {
    description: '',
    tags: [],
    semanticVersion: '2.0',
    createdWith: 'Lumio AI Engineering Workbench',
  };

  return {
    schemaVersion: '2.1',
    metadata: {
      ...metadata,
      semanticVersion: '2.0',
    },
    nodes,
    edges,
    gridStyle: normalizeGridStyle(file.gridStyle),
    defaultPathType: normalizePathType(file.defaultPathType),
    freehandStrokes,
    cloudExtensions: (file.cloudExtensions as ArchitectureModel['cloudExtensions']) ?? {},
    simulationConfig: (file.simulationConfig as ArchitectureModel['simulationConfig']) ?? {
      enabled: false,
      trafficLoadRPS: 100,
      failureMode: 'none',
    },
  };
}

function normalizeGridStyle(style: unknown): 'lines' | 'plain' {
  return style === 'plain' || style === 'none' ? 'plain' : 'lines';
}

function normalizePathType(pathType: unknown): EdgePathType {
  return ['bezier', 'smoothstep', 'step', 'straight'].includes(String(pathType)) ? pathType as EdgePathType : 'bezier';
}

export function createDefaultArchitectureModel(name = 'Untitled Project'): ArchitectureModel {
  return {
    schemaVersion: '2.1',
    metadata: {
      description: '',
      tags: [],
      semanticVersion: '2.0',
      createdWith: 'Lumio AI Engineering Workbench',
    },
    nodes: [],
    edges: [],
    gridStyle: 'lines',
    defaultPathType: 'bezier',
    freehandStrokes: [],
    cloudExtensions: {},
    simulationConfig: {
      enabled: false,
      trafficLoadRPS: 100,
      failureMode: 'none',
    },
  };
}

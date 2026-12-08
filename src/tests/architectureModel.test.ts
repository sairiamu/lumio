import { describe, it, expect } from 'vitest';
import { migrateArchitectureModel, createDefaultArchitectureModel } from '../domains/architecture/migration';
import { migrateProject } from '../utils/exportUtils';

describe('ArchitectureModel & Migration', () => {
  it('creates a valid default v2.0 architecture model', () => {
    const model = createDefaultArchitectureModel('Test Project');
    expect(model.schemaVersion).toBe('2.1');
    expect(model.nodes).toEqual([]);
    expect(model.edges).toEqual([]);
    expect(model.simulationConfig?.enabled).toBe(false);
  });

  it('migrates legacy v1.0 project objects successfully', () => {
    const legacy = {
      version: '1.0',
      projectName: 'Legacy App',
      nodes: [{ id: '1', type: 'card', position: { x: 0, y: 0 }, data: { label: 'Node 1' } }],
      edges: [],
      freehandStrokes: [],
      projectType: 'elemental-sketch',
    };

    const migrated = migrateArchitectureModel(legacy);
    expect(migrated.schemaVersion).toBe('2.1');
    expect(migrated.nodes.length).toBe(1);
    expect(migrated.nodes[0].id).toBe('1');
    expect(migrated.simulationConfig).toBeDefined();
    expect(migrated.gridStyle).toBe('lines');
  });

  it('migrates saved dot grids to lines while preserving plain boards', () => {
    expect(migrateArchitectureModel({ schemaVersion: '2.0', nodes: [], edges: [], gridStyle: 'dots' }).gridStyle).toBe('lines');
    expect(migrateArchitectureModel({ schemaVersion: '2.0', nodes: [], edges: [], gridStyle: 'plain' }).gridStyle).toBe('plain');
  });

  it('upgrades version 2.0 grouped node data without changing hierarchy', () => {
    const legacyNodes = [{ id: 'g', type: 'group', position: { x: 0, y: 0 }, data: { title: 'Group' } }, { id: 'child', type: 'rect', parentId: 'g', extent: 'parent', position: { x: 8, y: 10 }, data: { title: 'Child' } }];
    const migrated = migrateArchitectureModel({ schemaVersion: '2.0', nodes: legacyNodes, edges: [], gridStyle: 'lines' });
    expect(migrated.schemaVersion).toBe('2.1');
    expect(migrated.nodes).toEqual(legacyNodes);
  });

  it('normalizes the legacy project file format grid style during open migration', () => {
    expect(migrateProject({ version: '1.2', gridStyle: 'dots' }).gridStyle).toBe('lines');
  });

  it('handles invalid or empty input gracefully', () => {
    const fallback = migrateArchitectureModel(null);
    expect(fallback.schemaVersion).toBe('2.1');
    expect(fallback.nodes).toEqual([]);
  });
});

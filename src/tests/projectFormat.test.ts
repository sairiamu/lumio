import { describe, expect, it } from 'vitest';
import { BUILT_IN_TEMPLATES } from '../data/templates';
import { parseDesign, parseLayout, parseManifest, parseLegacyDesign, parseStackSpec, serialize, splitModel, joinModel, createManifest, migrateLegacyProject, liveStepReferences, suggestPresentationOrder } from '../domains/project';
import { Node } from '@xyflow/react';
import { NodeData } from '../types';

describe('Lumio project folder domain format', () => {
  it('splits and joins every built-in template without losing model fields', () => {
    for (const template of BUILT_IN_TEMPLATES) {
      const { design, layout } = splitModel({ nodes: template.nodes, edges: template.edges });
      const joined = joinModel(design, layout);
      expect(joined.model.nodes).toEqual(template.nodes);
      expect(joined.model.edges).toEqual(template.edges);
      expect(joined.warnings).toEqual([]);
    }
  });

  it('keeps simulation and provider extensions in design and persists them', () => {
    const { design } = splitModel({ nodes: [], edges: [], simulationConfig: { enabled: true, trafficLoadRPS: 42 }, cloudExtensions: { n: { provider: 'aws' } } } as never);
    expect(design.simulationConfig?.trafficLoadRPS).toBe(42);
    expect(design.cloudExtensions?.n.provider).toBe('aws');
  });

  it('stores presentation in versioned design data and opens older projects without it', () => {
    const presentation = { schemaVersion: '1.0' as const, steps: [{ id: 's1', nodeIds: ['api'], edgeIds: [], title: 'Request', durationSeconds: 5 }] };
    const docs = splitModel({ nodes: [{ id: 'api', type: 'rect', position: { x: 0, y: 0 }, data: { title: 'API', description: '', parameters: [] } }], edges: [], presentation } as never);
    expect(docs.design.presentation).toEqual(presentation);
    expect(joinModel(docs.design, docs.layout).model.presentation).toEqual(presentation);
    expect(joinModel({ ...docs.design, presentation: undefined }, docs.layout).model.presentation).toBeUndefined();
    expect(parseDesign({ ...docs.design, presentation }).ok).toBe(true);
  });

  it('suggests a deterministic direction order and retains cyclic steps', () => {
    const steps = ['c', 'a', 'b'].map((nodeId) => ({ id: nodeId, nodeIds: [nodeId], edgeIds: [], title: nodeId, durationSeconds: 5 }));
    const edges = [{ id: 'ab', source: 'a', target: 'b' }, { id: 'bc', source: 'b', target: 'c' }];
    expect(suggestPresentationOrder(steps, edges).map((step) => step.id)).toEqual(['a', 'b', 'c']);
    expect(suggestPresentationOrder(steps, [...edges, { id: 'ca', source: 'c', target: 'a' }]).map((step) => step.id)).toEqual(['c', 'a', 'b']);
  });

  it('filters deleted references for display without changing saved references', () => {
    const step = { id: 's', nodeIds: ['kept', 'deleted'], edgeIds: ['lost-edge'], title: 'Step', durationSeconds: 4 };
    expect(liveStepReferences(step, new Set(['kept']), new Set())).toMatchObject({ nodeIds: ['kept'], edgeIds: [] });
    expect(step.nodeIds).toEqual(['kept', 'deleted']);
    expect(step.edgeIds).toEqual(['lost-edge']);
  });

  it('keeps visual edits confined to layout and serializes deterministically', () => {
    const node: Node<NodeData> = { id: 'n', type: 'rect', position: { x: 1, y: 2 }, data: { title: 'API', description: '', parameters: [], clayColor: 'blue' } };
    const base = splitModel({ nodes: [node], edges: [] });
    const moved = splitModel({ nodes: [{ ...node, position: { x: 20, y: 30 } }], edges: [] });
    expect(moved.design).toEqual(base.design);
    expect(serialize(moved.design)).toBe(serialize(base.design));
    expect(serialize(moved.layout)).not.toBe(serialize(base.layout));
    expect(serialize({ b: 1, a: 2 })).toBe(serialize({ a: 2, b: 1 }));
  });

  it('round-trips presentation order and background in layout and filters deleted nodes', () => {
    const nodes = ['a', 'b'].map((id) => ({ id, type: 'rect', position: { x: 0, y: 0 }, data: { title: id, description: '', parameters: [] } }));
    const presentationLayout = { schemaVersion: '1.0' as const, nodeOrder: ['b', 'a', 'deleted'], background: { preset: 'custom' as const, customColor: '#234567' }, backgroundDesignVisibility: 46 };
    const documents = splitModel({ nodes, edges: [], presentationLayout } as never);
    expect(documents.design).not.toHaveProperty('presentation');
    expect(documents.layout.presentation).toEqual({ ...presentationLayout, nodeOrder: ['b', 'a'] });
    const opened = joinModel(documents.design, documents.layout).model;
    expect(opened.presentationLayout).toEqual({ ...presentationLayout, nodeOrder: ['b', 'a'] });
    const oldLayout = { ...documents.layout, presentation: undefined };
    expect(joinModel(documents.design, oldLayout).model.presentationLayout).toBeUndefined();
  });

  it('warns for orphan layout and missing node layout', () => {
    const design = { schemaVersion: '3.0', metadata: {}, components: [{ id: 'missing', data: {} }], connections: [] } as never;
    const layout = { schemaVersion: '1.0', nodes: { orphan: { position: { x: 0, y: 0 } } }, edges: {}, freehandStrokes: [], shapeStyle: {}, gridStyle: 'lines', defaultPathType: 'bezier' } as never;
    const result = joinModel(design, layout);
    expect(result.warnings).toHaveLength(2);
    expect(result.model.nodes[0].position).toEqual(joinModel(design, layout).model.nodes[0].position);
  });

  it('returns typed validation errors and parses manifests', () => {
    expect(parseManifest(createManifest({ name: 'Example' })).ok).toBe(true);
    expect(parseManifest({ format: 'wrong' })).toMatchObject({ ok: false });
    expect(parseDesign('{')).toMatchObject({ ok: false, errors: [{ code: 'invalid_json' }] });
    expect(parseLayout({ schemaVersion: 'bad' })).toMatchObject({ ok: false });
    const layout = { schemaVersion: '1.0', nodes: {}, edges: {}, freehandStrokes: [], shapeStyle: {}, gridStyle: 'lines', presentation: { schemaVersion: '1.0', nodeOrder: [], background: { preset: 'white' }, backgroundDesignVisibility: 101 } };
    expect(parseLayout(layout)).toMatchObject({ ok: false, errors: [{ path: 'presentation.backgroundDesignVisibility' }] });
  });

  it('validates stack references as node ids and preserves extra fields', () => {
    const stack = { schemaVersion: '1.0', languages: [{ nodeId: 'api', name: 'TypeScript', runtimeHint: 'node' }], frameworks: [], datastores: [], infrastructure: [], notes: 'Primary service', futureField: true };
    expect(parseStackSpec(stack)).toMatchObject({ ok: true, value: { languages: [{ nodeId: 'api', runtimeHint: 'node' }], futureField: true } });
    expect(parseStackSpec(stack, ['db'])).toMatchObject({ ok: false, errors: [{ code: 'unknown_node' }] });
    expect(parseStackSpec({ ...stack, languages: [{ name: 'TypeScript' }] })).toMatchObject({ ok: false, errors: [{ path: 'languages.0.nodeId' }] });
  });

  it('routes legacy data through architecture migration', () => {
    const legacy = parseLegacyDesign({ schemaVersion: '2.1', metadata: {}, nodes: [], edges: [], cloudExtensions: { x: { region: 'eu' } }, simulationConfig: { enabled: true } });
    expect(legacy.ok && legacy.value.cloudExtensions?.x.region).toBe('eu');
    expect(legacy.ok && legacy.value.simulationConfig?.enabled).toBe(true);
  });

  it('round-trips a legacy combined model through migration and the new split', () => {
    const legacy = { schemaVersion: '2.1', metadata: { description: 'old' }, nodes: [{ id: 'legacy-node', type: 'rect', position: { x: 12, y: 34 }, data: { title: 'Legacy', description: 'kept', parameters: [], semantic: { category: 'service', metadata: {} }, futureField: 7 } }], edges: [], freehandStrokes: [], cloudExtensions: { app: { provider: 'aws' } }, simulationConfig: { enabled: true, trafficLoadRPS: 17 } };
    const documents = migrateLegacyProject(legacy);
    const result = joinModel(documents.design, documents.layout);
    expect(result.model.nodes[0]).toMatchObject(legacy.nodes[0]);
    expect(result.model.simulationConfig).toEqual(legacy.simulationConfig);
    expect(result.model.cloudExtensions).toEqual(legacy.cloudExtensions);
    expect(result.warnings).toEqual([]);
  });
});

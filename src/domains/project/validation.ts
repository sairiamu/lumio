import { ProjectDesign, ProjectLayout, ProjectManifest, ParseIssue, ParseResult, StackSpec } from './types';

const object = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const issue = (path: string, message: string, code = 'invalid_type'): ParseIssue => ({ code, path, message });
const jsonInput = (input: unknown): ParseResult<unknown> => {
  if (typeof input !== 'string') return { ok: true, value: input };
  try { return { ok: true, value: JSON.parse(input) as unknown }; }
  catch (error) { return { ok: false, errors: [issue('$', error instanceof Error ? error.message : 'Invalid JSON', 'invalid_json')] }; }
};
function parsed<T>(input: unknown, check: (v: Record<string, unknown>) => ParseIssue[], cast: (v: Record<string, unknown>) => T): ParseResult<T> {
  const decoded = jsonInput(input);
  if (!decoded.ok) return decoded;
  if (!object(decoded.value)) return { ok: false, errors: [issue('$', 'Expected an object')] };
  const errors = check(decoded.value);
  return errors.length ? { ok: false, errors } : { ok: true, value: cast(decoded.value) };
}
const isArray = (v: unknown) => Array.isArray(v);

export function parseManifest(input: unknown): ParseResult<ProjectManifest> {
  return parsed(input, (v) => {
    const e: ParseIssue[] = [];
    if (v.format !== 'lumio-project') e.push(issue('format', 'Expected "lumio-project"'));
    if (v.formatVersion !== '1.0') e.push(issue('formatVersion', 'Expected "1.0"'));
    if (typeof v.projectId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v.projectId)) e.push(issue('projectId', 'Expected a UUID v4'));
    for (const key of ['name', 'description', 'createdAt', 'updatedAt', 'createdWith']) if (typeof v[key] !== 'string') e.push(issue(key, 'Expected a string'));
    if (!isArray(v.tags) || !v.tags.every((tag) => typeof tag === 'string')) e.push(issue('tags', 'Expected an array of strings'));
    if (!object(v.files)) e.push(issue('files', 'Expected file references'));
    else for (const key of ['design', 'layout', 'about']) if (typeof v.files[key] !== 'string') e.push(issue(`files.${key}`, 'Expected a string'));
    return e;
  }, (v) => v as unknown as ProjectManifest);
}

export function parseDesign(input: unknown): ParseResult<ProjectDesign> {
  return parsed(input, (v) => {
    const e: ParseIssue[] = [];
    if (v.schemaVersion !== '3.0') e.push(issue('schemaVersion', 'Expected "3.0"'));
    if (!isArray(v.components)) e.push(issue('components', 'Expected an array'));
    if (!isArray(v.connections)) e.push(issue('connections', 'Expected an array'));
    if (!object(v.metadata)) e.push(issue('metadata', 'Expected an object'));
    if (v.presentation !== undefined && (!object(v.presentation) || v.presentation.schemaVersion !== '1.0' || !isArray(v.presentation.steps))) e.push(issue('presentation', 'Expected presentation schema 1.0 with steps'));
    if (isArray(v.components)) v.components.forEach((n, i) => { if (!object(n) || typeof n.id !== 'string' || !object(n.data)) e.push(issue(`components.${i}`, 'Expected a component with id and data')); });
    if (isArray(v.connections)) v.connections.forEach((n, i) => { if (!object(n) || typeof n.id !== 'string' || typeof n.source !== 'string' || typeof n.target !== 'string') e.push(issue(`connections.${i}`, 'Expected a connection with id, source, and target')); });
    return e;
  }, (v) => v as unknown as ProjectDesign);
}

export function parseLayout(input: unknown): ParseResult<ProjectLayout> {
  return parsed(input, (v) => {
    const e: ParseIssue[] = [];
    if (v.schemaVersion !== '1.0') e.push(issue('schemaVersion', 'Expected "1.0"'));
    if (!object(v.nodes)) e.push(issue('nodes', 'Expected an object keyed by node id'));
    if (!object(v.edges)) e.push(issue('edges', 'Expected an object keyed by edge id'));
    if (!isArray(v.freehandStrokes)) e.push(issue('freehandStrokes', 'Expected an array'));
    if (!object(v.shapeStyle)) e.push(issue('shapeStyle', 'Expected an object'));
    if (!['lines', 'plain'].includes(String(v.gridStyle))) e.push(issue('gridStyle', 'Expected "lines" or "plain"'));
    if (v.presentation !== undefined) {
      if (!object(v.presentation) || v.presentation.schemaVersion !== '1.0' || !isArray(v.presentation.nodeOrder) || !object(v.presentation.background)) e.push(issue('presentation', 'Expected presentation order and background schema 1.0'));
      else {
        if (!v.presentation.nodeOrder.every((id) => typeof id === 'string')) e.push(issue('presentation.nodeOrder', 'Expected an array of node ids'));
        const background = v.presentation.background as Record<string, unknown>;
        if (!['white', 'light-grey', 'dark', 'brand-blue', 'custom'].includes(String(background.preset))) e.push(issue('presentation.background.preset', 'Unknown presentation background'));
        if (background.customColor !== undefined && (typeof background.customColor !== 'string' || !/^#[\da-f]{6}$/i.test(background.customColor))) e.push(issue('presentation.background.customColor', 'Expected a six-digit hex colour'));
        if (v.presentation.backgroundDesignVisibility !== undefined && (typeof v.presentation.backgroundDesignVisibility !== 'number' || v.presentation.backgroundDesignVisibility < 0 || v.presentation.backgroundDesignVisibility > 100)) e.push(issue('presentation.backgroundDesignVisibility', 'Expected a percentage from 0 to 100'));
      }
    }
    return e;
  }, (v) => v as unknown as ProjectLayout);
}

export function parseStackSpec(input: unknown, componentIds?: readonly string[]): ParseResult<StackSpec> {
  return parsed(input, (v) => {
    const e: ParseIssue[] = [];
    if (v.schemaVersion !== '1.0') e.push(issue('schemaVersion', 'Expected "1.0"'));
    for (const key of ['languages', 'frameworks', 'datastores', 'infrastructure']) {
      const items = v[key];
      if (!isArray(items)) e.push(issue(key, 'Expected an array'));
      else items.forEach((item, index) => {
        if (!object(item) || typeof item.nodeId !== 'string' || !item.nodeId.trim()) e.push(issue(`${key}.${index}.nodeId`, 'Expected a non-empty component node id'));
        else {
          if (componentIds && !componentIds.includes(item.nodeId)) e.push(issue(`${key}.${index}.nodeId`, `No design component has id "${item.nodeId}"`, 'unknown_node'));
          for (const field of ['name', 'version', 'notes']) if (item[field] !== undefined && typeof item[field] !== 'string') e.push(issue(`${key}.${index}.${field}`, 'Expected a string'));
        }
      });
    }
    if (typeof v.notes !== 'string') e.push(issue('notes', 'Expected a string'));
    return e;
  }, (v) => v as unknown as StackSpec);
}

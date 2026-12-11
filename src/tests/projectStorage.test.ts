import { describe, expect, it } from 'vitest';
import { splitModel } from '../domains/project';
import { ABOUT_TEMPLATE, createProjectStorage, ProjectFileSystem } from '../services/projectStorage';

class MemoryFs implements ProjectFileSystem {
  files = new Map<string, string>();
  dirs = new Set<string>(['/work']);
  events: string[] = [];
  async exists(path: string) { return this.files.has(path) || this.dirs.has(path); }
  async mkdir(path: string, options?: { recursive?: boolean }) {
    this.events.push(`mkdir:${path}`);
    if (options?.recursive) {
      const pieces = path.split('/').filter(Boolean);
      let current = '';
      for (const piece of pieces) { current += `/${piece}`; this.dirs.add(current); }
    } else this.dirs.add(path);
  }
  async readTextFile(path: string) { const value = this.files.get(path); if (value === undefined) throw new Error(`missing ${path}`); return value; }
  async writeTextFile(path: string, contents: string) { this.events.push(`write:${path}`); this.files.set(path, contents); }
  async rename(from: string, to: string) {
    this.events.push(`rename:${from}->${to}`);
    const value = this.files.get(from);
    if (value === undefined) throw new Error(`missing ${from}`);
    this.files.set(to, value); this.files.delete(from);
  }
  async remove(path: string) { this.events.push(`remove:${path}`); this.files.delete(path); }
  async readDir(path: string) {
    const prefix = `${path}/`;
    const names = new Set<string>();
    for (const item of [...this.files.keys(), ...this.dirs]) if (item.startsWith(prefix)) names.add(item.slice(prefix.length).split('/')[0]);
    return [...names].filter(Boolean).map((name) => ({ name, isFile: this.files.has(`${path}/${name}`), isDirectory: this.dirs.has(`${path}/${name}`) }));
  }
  async copyFile(from: string, to: string) { const value = this.files.get(from); if (value === undefined) throw new Error(`missing ${from}`); this.files.set(to, value); }
  async stat(path: string) { return { isDirectory: this.dirs.has(path), isFile: this.files.has(path) }; }
}

const initial = () => splitModel({ nodes: [{ id: 'api', type: 'rect', position: { x: 10, y: 20 }, data: { title: 'API', description: '', parameters: [] } }], edges: [], shapeStyle: { fill: 'surface', stroke: 'border', strokeWidth: 2, fontSize: 13, fontFamily: 'mono', opacity: 1 } } as never);

describe('projectStorage', () => {
  it('creates and opens a round trip with safe atomic writes and manifest last', async () => {
    const fs = new MemoryFs();
    const storage = createProjectStorage(fs);
    const path = await storage.createProject('/work', 'Example', { ...initial(), about: 'Description' });
    expect(path).toBe('/work/Example.lumio');
    expect(fs.files.has(`${path}/lumio.json.tmp`)).toBe(false);
    const committed = fs.events.filter((event) => event.startsWith('rename:')).map((event) => event.split('->')[1]);
    expect(committed[committed.length - 1]).toBe(`${path}/lumio.json`);
    const opened = await storage.openProject(path);
    expect(opened.model.nodes[0].position).toEqual({ x: 10, y: 20 });
    expect(await fs.readTextFile(`${path}/about.md`)).toBe('Description');
  });

  it('starts a new project with the human and agent project brief template', async () => {
    const fs = new MemoryFs();
    const storage = createProjectStorage(fs);
    const path = await storage.createProject('/work', 'Brief', initial());
    expect(await fs.readTextFile(`${path}/about.md`)).toBe(ABOUT_TEMPLATE);
    for (const heading of ['Overview', 'Goals', 'Non-goals', 'Users', 'Constraints', 'Open questions']) expect(ABOUT_TEMPLATE).toContain(`# ${heading}`);
  });

  it('keeps design metadata and unknown design fields when saving an opened model', async () => {
    const fs = new MemoryFs();
    const storage = createProjectStorage(fs);
    const docs = initial();
    docs.design.metadata = { description: 'domain summary', tags: ['cloud'] };
    docs.design.futureDesignField = { retained: true };
    const path = await storage.createProject('/work', 'Metadata', docs);
    const opened = await storage.openProject(path);
    expect((await storage.saveProject(path, opened.model)).status).toBe('unchanged');
    const persisted = JSON.parse(await fs.readTextFile(`${path}/design.json`));
    expect(persisted.metadata.description).toBe('domain summary');
    expect(persisted.futureDesignField).toEqual({ retained: true });
  });

  it('saves and reopens the Flow playback timeline in design.json', async () => {
    const fs = new MemoryFs(); const storage = createProjectStorage(fs);
    const docs = { ...initial(), design: { ...initial().design, presentation: { schemaVersion: '1.0' as const, steps: [{ id: 'one', nodeIds: ['api', 'deleted'], edgeIds: [], title: 'Ingress', note: 'Start here', durationSeconds: 8 }] } } };
    const path = await storage.createProject('/work', 'Flow', docs);
    const opened = await storage.openProject(path);
    expect(opened.model.presentation?.steps[0]).toMatchObject({ id: 'one', nodeIds: ['api', 'deleted'], title: 'Ingress' });
    expect(JSON.parse(await fs.readTextFile(`${path}/design.json`)).presentation.schemaVersion).toBe('1.0');
  });

  it('writes only changed documents and reports external design/layout changes as conflicts', async () => {
    const fs = new MemoryFs();
    const storage = createProjectStorage(fs);
    const path = await storage.createProject('/work', 'Save', initial());
    await storage.openProject(path);
    fs.events = [];
    expect(await storage.saveProject(path, initial())).toEqual({ status: 'unchanged', projectPath: path });
    expect(fs.events).toEqual([]);
    const moved = splitModel({ nodes: [{ id: 'api', type: 'rect', position: { x: 99, y: 88 }, data: { title: 'API', description: '', parameters: [] } }], edges: [], shapeStyle: initial().layout.shapeStyle } as never);
    expect((await storage.saveProject(path, moved)).status).toBe('saved');
    expect(fs.events.some((event) => event.includes('/design.json.tmp'))).toBe(false);
    const designPath = `${path}/design.json`;
    await fs.writeTextFile(designPath, `${await fs.readTextFile(designPath)} `);
    expect(await storage.saveProject(path, moved)).toMatchObject({ status: 'conflict', files: ['design.json'], reason: 'external-change' });
    expect((await storage.saveProject(path, moved, { overwriteConflicts: true })).status).toBe('saved');
    expect(await createProjectStorage(fs).saveProject(path, moved)).toMatchObject({ status: 'conflict', reason: 'no-baseline' });
  });

  it('saves and reopens presentation order and background in layout.json', async () => {
    const fs = new MemoryFs(); const storage = createProjectStorage(fs);
    const docs = splitModel({ nodes: [{ id: 'api', type: 'rect', position: { x: 10, y: 20 }, data: { title: 'API', description: '', parameters: [] } }], edges: [], presentationLayout: { schemaVersion: '1.0', nodeOrder: ['api'], background: { preset: 'brand-blue' }, backgroundDesignVisibility: 37 } } as never);
    const path = await storage.createProject('/work', 'Presented', docs);
    const diskLayout = JSON.parse(await fs.readTextFile(`${path}/layout.json`));
    expect(diskLayout.presentation).toMatchObject({ nodeOrder: ['api'], background: { preset: 'brand-blue' }, backgroundDesignVisibility: 37 });
    expect(JSON.parse(await fs.readTextFile(`${path}/design.json`))).not.toHaveProperty('presentation');
    expect((await storage.openProject(path)).model.presentationLayout).toMatchObject(diskLayout.presentation);
  });

  it('preserves unknown files and refuses to overwrite without confirmation', async () => {
    const fs = new MemoryFs();
    const storage = createProjectStorage(fs);
    const path = await storage.createProject('/work', 'Keep', initial());
    fs.files.set(`${path}/notes.txt`, 'user data');
    fs.dirs.add(`${path}/docs`);
    fs.files.set(`${path}/docs/spec.md`, 'spec');
    await expect(storage.createProject('/work', 'Keep', initial())).rejects.toThrow('already exists');
    await storage.createProject('/work', 'Keep', initial(), { confirmOverwrite: true });
    expect(fs.files.get(`${path}/notes.txt`)).toBe('user data');
    expect(fs.files.get(`${path}/docs/spec.md`)).toBe('spec');
  });

  it('converts legacy JSON without modifying the original file', async () => {
    const fs = new MemoryFs();
    const storage = createProjectStorage(fs);
    fs.files.set('/work/Old.lumio.json', JSON.stringify({ version: '1.2', projectName: 'Old', nodes: [{ id: 'n', type: 'rect', position: { x: 5, y: 6 }, data: { title: 'Old node', description: '', parameters: [] } }], edges: [], freehandStrokes: [], simulationConfig: { enabled: true }, cloudExtensions: { n: { region: 'eu' } } }));
    const original = await fs.readTextFile('/work/Old.lumio.json');
    const path = await storage.convertLegacy('/work/Old.lumio.json', '/work');
    const opened = await storage.openProject(path);
    expect(await fs.readTextFile('/work/Old.lumio.json')).toBe(original);
    expect(opened.model.nodes[0].position).toEqual({ x: 5, y: 6 });
    expect(opened.model.simulationConfig).toMatchObject({ enabled: true });
    expect(opened.model.cloudExtensions).toMatchObject({ n: { region: 'eu' } });
  });

  it('duplicates unknown files while assigning a fresh project id', async () => {
    const fs = new MemoryFs();
    const storage = createProjectStorage(fs);
    const sourceDocs = initial();
    sourceDocs.design.presentation = { schemaVersion: '1.0', steps: [{ id: 'flow-1', nodeIds: ['api'], edgeIds: [], title: 'Ingress', durationSeconds: 5 }] };
    const source = await storage.createProject('/work', 'Source', sourceDocs);
    fs.files.set(`${source}/README.txt`, 'keep me');
    fs.dirs.add(`${source}/assets`);
    fs.files.set(`${source}/assets/image.bin`, 'bytes');
    const sourceId = JSON.parse(await fs.readTextFile(`${source}/lumio.json`)).projectId;
    const duplicate = await storage.duplicateProject(source, 'Copy');
    const duplicateManifest = JSON.parse(await fs.readTextFile(`${duplicate}/lumio.json`));
    expect(duplicateManifest.projectId).not.toBe(sourceId);
    expect(fs.files.get(`${duplicate}/README.txt`)).toBe('keep me');
    expect(fs.files.get(`${duplicate}/assets/image.bin`)).toBe('bytes');
    expect(JSON.parse(await fs.readTextFile(`${duplicate}/design.json`)).presentation.steps[0].title).toBe('Ingress');
    expect(fs.files.get(`${source}/README.txt`)).toBe('keep me');
  });

  it('attaches files into optional folders and removes only after a caller confirmation', async () => {
    const fs = new MemoryFs();
    const storage = createProjectStorage(fs);
    const project = await storage.createProject('/work', 'Files', initial());
    fs.files.set('/work/source.pdf', 'pdf bytes');
    const copied = await storage.attachFile(project, '/work/source.pdf', 'docs');
    expect(copied).toBe(`${project}/docs/source.pdf`);
    expect(fs.files.get('/work/source.pdf')).toBe('pdf bytes');
    expect(await storage.listProjectFiles(project)).toMatchObject([{ kind: 'docs', name: 'source.pdf' }]);
    await storage.removeProjectFile(project, 'docs/source.pdf');
    expect(fs.files.has(copied)).toBe(false);
    await expect(storage.removeProjectFile(project, 'design.json')).rejects.toThrow('Only files');
  });

  it('creates and validates specs/stack.json on first use', async () => {
    const fs = new MemoryFs();
    const storage = createProjectStorage(fs);
    const project = await storage.createProject('/work', 'Stack', initial());
    const path = await storage.createStackSpec(project);
    expect(path).toBe(`${project}/specs/stack.json`);
    expect(JSON.parse(await fs.readTextFile(path))).toEqual({ schemaVersion: '1.0', languages: [], frameworks: [], datastores: [], infrastructure: [], notes: '' });
  });

  it('cleans only Lumio-owned temporary files and refuses newer format versions', async () => {
    const fs = new MemoryFs();
    const storage = createProjectStorage(fs);
    const path = await storage.createProject('/work', 'Version', initial());
    fs.files.set(`${path}/design.json.tmp`, 'stale');
    fs.files.set(`${path}/user.tmp`, 'keep');
    const manifest = JSON.parse(await fs.readTextFile(`${path}/lumio.json`));
    manifest.formatVersion = '2.0';
    fs.files.set(`${path}/lumio.json`, JSON.stringify(manifest));
    await expect(storage.openProject(path)).rejects.toThrow('newer than this app supports');
    expect(fs.files.has(`${path}/design.json.tmp`)).toBe(false);
    expect(fs.files.get(`${path}/user.tmp`)).toBe('keep');
  });

  it('requires the .lumio folder suffix when opening or saving', async () => {
    const storage = createProjectStorage(new MemoryFs());
    await expect(storage.openProject('/work/plain-folder')).rejects.toThrow('.lumio suffix');
    await expect(storage.saveProject('/work/plain-folder', initial())).rejects.toThrow('.lumio suffix');
  });
});

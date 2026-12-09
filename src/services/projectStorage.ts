import { open as openDialog } from '@tauri-apps/plugin-dialog';
import { copyFile, exists, mkdir, readDir, readTextFile, remove, rename, stat, writeTextFile } from '@tauri-apps/plugin-fs';
import { splitModel, joinModel, serialize, createManifest, parseManifest, parseDesign, parseLayout, migrateLegacyProject } from '../domains/project';
import { ProjectDesign, ProjectLayout, ProjectManifest, ProjectModel } from '../domains/project/types';
import { CanvasState, EdgeData, NodeData } from '../types';
import { Edge, Node } from '@xyflow/react';

export interface ProjectFileSystem {
  exists(path: string): Promise<boolean>;
  mkdir(path: string, options?: { recursive?: boolean }): Promise<void>;
  readTextFile(path: string): Promise<string>;
  writeTextFile(path: string, contents: string): Promise<void>;
  rename(from: string, to: string): Promise<void>;
  remove(path: string): Promise<void>;
  readDir(path: string): Promise<Array<{ name: string; isFile: boolean; isDirectory: boolean; isSymlink?: boolean }>>;
  copyFile(from: string, to: string): Promise<void>;
  stat(path: string): Promise<{ isDirectory: boolean; isFile: boolean; isSymlink?: boolean }>;
}

const tauriFs: ProjectFileSystem = { exists, mkdir, readTextFile, writeTextFile, rename, remove, readDir, copyFile, stat };
export interface ProjectDocuments { design: ProjectDesign; layout: ProjectLayout; about?: string; manifest?: Partial<ProjectManifest> }
export type ProjectState = ProjectDocuments | (Partial<CanvasState> & { nodes: Node<NodeData>[]; edges: Edge<EdgeData>[] });
export type SaveResult = { status: 'saved' | 'unchanged'; projectPath: string } | { status: 'conflict'; projectPath: string; files: Array<'design.json' | 'layout.json'>; reason: 'external-change' | 'no-baseline' };
export interface CreateProjectOptions { confirmOverwrite?: boolean; about?: string; manifest?: Partial<ProjectManifest> }
export interface SaveProjectOptions { overwriteConflicts?: boolean }

const OWNED_FILES = ['lumio.json', 'design.json', 'layout.json', 'about.md'] as const;
const tmpPath = (path: string) => `${path}.tmp`;
const joinPath = (base: string, name: string) => `${base.replace(/[\\/]+$/, '')}${base.includes('\\') && !base.includes('/') ? '\\' : '/'}${name}`;
const basename = (path: string) => { const parts = path.split(/[\\/]/).filter(Boolean); return parts[parts.length - 1] ?? ''; };
const dirname = (path: string) => path.replace(/[\\/][^\\/]*$/, '') || path;
const baseNameWithoutExtension = (path: string) => basename(path).replace(/\.lumio(?:\.json)?$/i, '').replace(/\.json$/i, '');
const assertLumioFolder = (path: string) => { if (!basename(path).toLowerCase().endsWith('.lumio')) throw new Error('Project folder must use the .lumio suffix.'); };

export function sanitizeProjectName(name: string): string {
  const normalized = Array.from(name).filter((character) => character.charCodeAt(0) >= 32).join('').trim().replace(/[<>:"/\\|?*]/g, '-').replace(/[. ]+$/g, '').replace(/\s+/g, ' ');
  if (!normalized || normalized === '.' || normalized === '..') throw new Error('Project name must contain at least one valid character.');
  const stem = normalized.replace(/\.lumio$/i, '');
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(stem)) throw new Error('Project name is reserved by the operating system.');
  return `${stem}.lumio`;
}

function shortHash(value: string): string {
  let first = 0x811c9dc5;
  let second = 0x9e3779b9;
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    first = Math.imul(first ^ code, 0x01000193);
    second = Math.imul(second ^ code, 0x85ebca6b);
  }
  return `${value.length}:${(first >>> 0).toString(16)}:${(second >>> 0).toString(16)}`;
}

function readOrThrow<T>(result: { ok: true; value: T } | { ok: false; errors: Array<{ path: string; message: string }> }, label: string): T {
  if (!result.ok) throw new Error(`Invalid ${label}: ${result.errors.map((error) => `${error.path}: ${error.message}`).join('; ')}`);
  return result.value;
}

function safeReference(projectPath: string, reference: string): string {
  if (!reference || reference.includes('..') || /[\\/]/.test(reference) || /^[A-Za-z]:/.test(reference)) {
    throw new Error(`Unsafe project file reference: ${reference}`);
  }
  return joinPath(projectPath, reference);
}

function asDocuments(state: ProjectState): ProjectDocuments {
  if ('design' in state && 'layout' in state) return state;
  const { design, layout } = splitModel(state);
  return { design, layout };
}

export function createProjectStorage(fs: ProjectFileSystem) {
  const baselines = new Map<string, { design: string; layout: string }>();

  async function writeAtomic(path: string, contents: string): Promise<void> {
    const temporary = tmpPath(path);
    await fs.writeTextFile(temporary, contents);
    await fs.rename(temporary, path);
  }

  async function cleanupOwnedTemps(projectPath: string, manifest?: ProjectManifest): Promise<void> {
    const known = new Set<string>(OWNED_FILES.map((file) => `${file}.tmp`));
    if (manifest) for (const ref of Object.values(manifest.files)) known.add(`${ref}.tmp`);
    for (const name of known) {
      const path = safeReference(projectPath, name);
      if (await fs.exists(path)) await fs.remove(path);
    }
  }

  async function readManifest(projectPath: string): Promise<ProjectManifest> {
    const manifestPath = joinPath(projectPath, 'lumio.json');
    const raw = JSON.parse(await fs.readTextFile(manifestPath)) as Record<string, unknown>;
    if (typeof raw.formatVersion === 'string' && /^\d+(?:\.\d+)*$/.test(raw.formatVersion)) {
      const parts = raw.formatVersion.split('.').map(Number);
      if (parts[0] > 1 || (parts[0] === 1 && (parts[1] ?? 0) > 0)) {
        throw new Error(`This project uses Lumio format ${raw.formatVersion}, which is newer than this app supports (1.0). Update Lumio to open it.`);
      }
    }
    return readOrThrow(parseManifest(raw), 'project manifest');
  }

  async function openProject(projectPath: string): Promise<{ manifest: ProjectManifest; model: ProjectModel; warnings: string[] }> {
    assertLumioFolder(projectPath);
    await cleanupOwnedTemps(projectPath);
    const manifest = await readManifest(projectPath);
    await cleanupOwnedTemps(projectPath, manifest);
    const designPath = safeReference(projectPath, manifest.files.design);
    const layoutPath = safeReference(projectPath, manifest.files.layout);
    const designText = await fs.readTextFile(designPath);
    const layoutText = await fs.readTextFile(layoutPath);
    const design = readOrThrow(parseDesign(designText), 'design document');
    const layout = readOrThrow(parseLayout(layoutText), 'layout document');
    const joined = joinModel(design, layout);
    baselines.set(projectPath, { design: shortHash(designText), layout: shortHash(layoutText) });
    return { manifest, model: joined.model, warnings: joined.warnings };
  }

  async function createProject(parentDir: string, name: string, initialModel: ProjectState, options: CreateProjectOptions = {}): Promise<string> {
    const folderName = sanitizeProjectName(name);
    const projectPath = joinPath(parentDir, folderName);
    const alreadyExists = await fs.exists(projectPath);
    if (alreadyExists && !options.confirmOverwrite) throw new Error(`Project folder already exists: ${projectPath}. Confirm overwrite to add or update Lumio-owned files.`);
    if (!alreadyExists) await fs.mkdir(projectPath, { recursive: true });
    const docs = asDocuments(initialModel);
    const incomingManifest = docs.manifest ?? options.manifest ?? {};
    let priorManifest: ProjectManifest | undefined;
    if (alreadyExists && await fs.exists(joinPath(projectPath, 'lumio.json'))) {
      try { priorManifest = await readManifest(projectPath); }
      catch (error) {
        if (error instanceof Error && error.message.includes('newer than this app supports')) throw error;
      }
    }
    const manifest = createManifest({ ...priorManifest, ...incomingManifest, projectId: priorManifest?.projectId ?? incomingManifest.projectId, createdAt: priorManifest?.createdAt ?? incomingManifest.createdAt, files: priorManifest?.files ?? incomingManifest.files, name: baseNameWithoutExtension(folderName) });
    const contents = [
      [manifest.files.design, serialize(docs.design)],
      [manifest.files.layout, serialize(docs.layout)],
      [manifest.files.about, docs.about ?? options.about ?? ''],
    ] as const;
    for (const [file, content] of contents) await writeAtomic(safeReference(projectPath, file), content);
    await writeAtomic(joinPath(projectPath, 'lumio.json'), serialize(manifest));
    baselines.set(projectPath, { design: shortHash(serialize(docs.design)), layout: shortHash(serialize(docs.layout)) });
    return projectPath;
  }

  async function saveProject(projectPath: string, state: ProjectState, options: SaveProjectOptions = {}): Promise<SaveResult> {
    assertLumioFolder(projectPath);
    const currentManifest = await readManifest(projectPath);
    const designPath = safeReference(projectPath, currentManifest.files.design);
    const layoutPath = safeReference(projectPath, currentManifest.files.layout);
    const aboutPath = safeReference(projectPath, currentManifest.files.about);
    const [diskDesign, diskLayout, diskAbout] = await Promise.all([fs.readTextFile(designPath), fs.readTextFile(layoutPath), fs.readTextFile(aboutPath)]);
    const diskHashes = { design: shortHash(diskDesign), layout: shortHash(diskLayout) };
    const baseline = baselines.get(projectPath);
    if (baseline) {
      const conflicts = (['design', 'layout'] as const).filter((key) => baseline[key] !== diskHashes[key]).map((key) => `${key}.json` as 'design.json' | 'layout.json');
      if (conflicts.length && !options.overwriteConflicts) return { status: 'conflict', projectPath, files: conflicts, reason: 'external-change' };
    } else if (!options.overwriteConflicts) return { status: 'conflict', projectPath, files: ['design.json', 'layout.json'], reason: 'no-baseline' };

    const docs = asDocuments(state);
    const nextDesign = serialize(docs.design);
    const nextLayout = serialize(docs.layout);
    const nextAbout = docs.about ?? diskAbout;
    const designChanged = nextDesign !== diskDesign;
    const layoutChanged = nextLayout !== diskLayout;
    const aboutChanged = nextAbout !== diskAbout;
    const requestedManifest = { ...currentManifest, ...(docs.manifest ?? {}), updatedAt: currentManifest.updatedAt, format: currentManifest.format, formatVersion: currentManifest.formatVersion, projectId: currentManifest.projectId, createdAt: currentManifest.createdAt, files: currentManifest.files };
    const manifestChanged = serialize(requestedManifest) !== serialize(currentManifest);
    if (!designChanged && !layoutChanged && !aboutChanged && !manifestChanged) return { status: 'unchanged', projectPath };
    if (designChanged) await writeAtomic(designPath, nextDesign);
    if (layoutChanged) await writeAtomic(layoutPath, nextLayout);
    if (aboutChanged) await writeAtomic(aboutPath, nextAbout);
    const now = new Date();
    const previousUpdated = Date.parse(currentManifest.updatedAt);
    const updatedAt = Number.isFinite(previousUpdated) && now.getTime() <= previousUpdated ? new Date(previousUpdated + 1).toISOString() : now.toISOString();
    const manifest = { ...requestedManifest, updatedAt };
    if (serialize(manifest) !== serialize(currentManifest)) await writeAtomic(joinPath(projectPath, 'lumio.json'), serialize(manifest));
    baselines.set(projectPath, { design: shortHash(nextDesign), layout: shortHash(nextLayout) });
    return { status: 'saved', projectPath };
  }

  async function convertLegacy(legacyJsonPath: string, parentDir: string): Promise<string> {
    const raw = JSON.parse(await fs.readTextFile(legacyJsonPath)) as Record<string, unknown>;
    const migrated = migrateLegacyProject(raw);
    const metadata = migrated.design.metadata;
    return createProject(parentDir, String(raw.projectName ?? raw.name ?? baseNameWithoutExtension(legacyJsonPath)), {
      ...migrated,
      about: metadata.description ?? '',
      manifest: { description: metadata.description ?? '', tags: metadata.tags ?? [], createdWith: metadata.createdWith ?? 'Lumio' },
    });
  }

  async function copyTree(source: string, target: string): Promise<void> {
    await fs.mkdir(target, { recursive: true });
    for (const entry of await fs.readDir(source)) {
      const from = joinPath(source, entry.name);
      const to = joinPath(target, entry.name);
      if (entry.isSymlink) throw new Error(`Cannot duplicate project containing a symbolic link: ${from}`);
      if (entry.isDirectory) await copyTree(from, to);
      else if (entry.isFile) await fs.copyFile(from, to);
    }
  }

  async function duplicateProject(projectPath: string, newName: string): Promise<string> {
    const opened = await openProject(projectPath);
    const folderName = sanitizeProjectName(newName);
    const target = joinPath(dirname(projectPath), folderName);
    if (await fs.exists(target)) throw new Error(`Project folder already exists: ${target}`);
    await copyTree(projectPath, target);
    const duplicateManifest = { ...opened.manifest, projectId: globalThis.crypto.randomUUID(), name: baseNameWithoutExtension(folderName), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    await writeAtomic(joinPath(target, 'lumio.json'), serialize(duplicateManifest));
    baselines.set(target, { design: shortHash(await fs.readTextFile(safeReference(target, duplicateManifest.files.design))), layout: shortHash(await fs.readTextFile(safeReference(target, duplicateManifest.files.layout))) });
    return target;
  }

  return { createProject, openProject, saveProject, convertLegacy, duplicateProject };
}

const defaultStorage = createProjectStorage(tauriFs);
export const createProject = defaultStorage.createProject;
export const openProject = defaultStorage.openProject;
export const saveProject = defaultStorage.saveProject;
export const convertLegacy = defaultStorage.convertLegacy;
export const duplicateProject = defaultStorage.duplicateProject;

/** A folder picked here receives a recursive, runtime-only Tauri fs scope. */
export async function chooseProjectDirectory(defaultPath?: string): Promise<string | null> {
  const selected = await openDialog({ directory: true, recursive: true, multiple: false, ...(defaultPath ? { defaultPath } : {}) });
  return typeof selected === 'string' ? selected : null;
}

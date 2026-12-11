import React, { useCallback, useEffect, useState } from 'react';
import { Plus, FileText, Clock, ChevronRight, RefreshCw } from 'lucide-react';
import { readDir } from '@tauri-apps/plugin-fs';
import { join } from '@tauri-apps/api/path';
import { ensureProjectsDir } from '../utils/projectDir';
import { useFileIO } from '../hooks/useFileIO';
import { useCanvasStore } from '../store/canvasStore';
import { openProject, convertLegacy, duplicateProject } from '../services/projectStorage';
import { useProjectPack } from '../hooks/useProjectPack';

interface ProjectInfo { name: string; path: string; updatedAt: Date; legacy?: boolean }
interface DashboardProps { onProjectSelected: () => void }

export const Dashboard: React.FC<DashboardProps> = ({ onProjectSelected }) => {
  const [projects, setProjects] = useState<ProjectInfo[]>([]);
  const { loadProject } = useFileIO();
  const projectPack = useProjectPack();
  const { setProjectName, setNodes, setEdges, setFreehandStrokes, setProjectPath, setTemplateModalOpen, setIsDirty, addToast } = useCanvasStore();

  const fetchProjects = useCallback(async () => {
    try {
      const dir = await ensureProjectsDir();
      const entries = await readDir(dir);
      const found = await Promise.all(entries.map(async (entry): Promise<ProjectInfo | null> => {
        const path = await join(dir, entry.name);
        if (entry.isDirectory && entry.name.toLowerCase().endsWith('.lumio')) {
          try {
            const { manifest } = await openProject(path);
            return { name: manifest.name, path, updatedAt: new Date(manifest.updatedAt) };
          } catch { return null; }
        }
        if (entry.isFile && entry.name.endsWith('.lumio.json')) return { name: entry.name.replace(/\.lumio\.json$/i, ''), path, updatedAt: new Date(0), legacy: true };
        return null;
      }));
      setProjects(found.filter((project): project is ProjectInfo => project !== null).sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()));
    } catch (error) {
      console.error('Failed to fetch projects:', error);
      addToast('Failed to load projects list', 'error');
    }
  }, [addToast]);

  useEffect(() => { void fetchProjects(); }, [fetchProjects]);

  const handleNewProject = () => {
    useCanvasStore.setState({ presentation: { schemaVersion: '1.0', steps: [] }, playbackStep: null, playbackDescription: '' });
    useCanvasStore.setState({ presentationLayout: { schemaVersion: '1.0', nodeOrder: [], background: { preset: 'white' } }, isPresenting: false, presentationIndex: 0 });
    setProjectName('Untitled Project'); setNodes([]); setEdges([]); setFreehandStrokes([]); setProjectPath(null); setIsDirty(false); setTemplateModalOpen(true); onProjectSelected();
  };
  const handleOpenProject = async (path: string) => { if (await loadProject(path)) onProjectSelected(); };
  const handleConvert = async (project: ProjectInfo) => {
    try {
      const dir = await ensureProjectsDir();
      const converted = await convertLegacy(project.path, dir);
      if (await loadProject(converted)) onProjectSelected();
      await fetchProjects();
    } catch (error) { addToast(`Legacy conversion failed: ${error instanceof Error ? error.message : String(error)}`, 'error'); }
  };
  const handleDuplicate = async (project: ProjectInfo) => {
    const name = window.prompt('Name for the duplicate project', `${project.name} Copy`);
    if (!name) return;
    try { await duplicateProject(project.path, name); addToast('Project duplicated', 'success'); await fetchProjects(); }
    catch (error) { addToast(`Project duplication failed: ${error instanceof Error ? error.message : String(error)}`, 'error'); }
  };

  return (
    <div className="min-h-screen bg-[var(--surface-canvas)] text-[var(--text-primary)] p-8 overflow-y-auto">
      <div className="max-w-6xl mx-auto flex justify-between items-center mb-12 relative z-10">
        <div><h1 className="text-3xl font-bold font-sora mb-2 text-[var(--text-primary)]">Lumio Studio</h1><p className="text-[var(--text-secondary)] font-inter text-sm">AI Engineering Workbench for System Design &amp; Cloud Architecture</p></div>
        <div className="flex gap-3">
          <button onClick={() => void projectPack.importPack(onProjectSelected)} disabled={projectPack.busy} className="flex items-center gap-2 px-5 py-3 border border-[var(--border-control)] bg-[var(--surface-panel)] text-[var(--text-primary)] rounded font-semibold disabled:opacity-50">Import Pack</button>
          <button onClick={handleNewProject} className="flex items-center gap-2 px-6 py-3 bg-[var(--accent-primary-default)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] rounded font-semibold transition-all shadow" aria-label="New Project"><Plus className="w-5 h-5" />New Project</button>
        </div>
      </div>
      {projectPack.busy && <p role="status" className="max-w-6xl mx-auto -mt-8 mb-6 text-sm text-[var(--text-secondary)]">Preparing project pack…</p>}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
        {projects.map((project) => <article key={project.path} className="bg-[var(--surface-panel)] border border-[var(--border-control)] p-6 rounded hover:border-[var(--accent-primary-default)] transition-all group flex flex-col shadow-[var(--elevation-1)]">
          <button onClick={() => void handleOpenProject(project.path)} className="text-left flex flex-col flex-1" aria-label={`Open ${project.name}`}>
            <div className="flex justify-between items-start mb-4"><div className="p-3 rounded bg-[var(--surface-raised)] text-[var(--accent-primary-default)] border border-[var(--border-subtle)]"><FileText className="w-6 h-6" /></div><span className="text-[10px] font-bold px-2 py-1 rounded bg-[var(--surface-raised)] text-[var(--text-secondary)] uppercase tracking-wider border border-[var(--border-subtle)]">{project.legacy ? 'Legacy project' : 'Architecture Canvas'}</span></div>
            <h3 className="text-lg font-semibold mb-1 truncate">{project.name}</h3><div className="flex items-center gap-2 text-[var(--text-muted)] text-sm mb-4"><Clock className="w-4 h-4" /><span>{project.legacy ? 'Legacy format' : project.updatedAt.toLocaleDateString()}</span></div>
            <div className="mt-auto flex items-center justify-between text-[var(--accent-primary-default)] text-sm font-medium"><span>{project.legacy ? 'Open project' : 'Open project'}</span><ChevronRight className="w-4 h-4" /></div>
          </button>
          {project.legacy ? <button onClick={() => void handleConvert(project)} className="mt-3 flex items-center gap-2 self-start text-sm text-[var(--text-primary)] hover:text-[var(--accent-primary-default)]" aria-label={`Convert legacy project ${project.name}`}><RefreshCw className="w-4 h-4" />Legacy: convert</button> : <div className="mt-3 flex gap-2"><button onClick={() => void projectPack.exportPack(project.path)} disabled={projectPack.busy} className="rounded border border-[var(--border-control)] px-3 py-1.5 text-sm text-[var(--text-primary)] disabled:opacity-50">Export Pack</button><button onClick={() => void handleDuplicate(project)} className="rounded border border-[var(--border-control)] px-3 py-1.5 text-sm text-[var(--text-primary)]">Duplicate</button></div>}
        </article>)}
        {projects.length === 0 && <div className="col-span-full py-32 flex flex-col items-center justify-center border border-dashed border-[var(--border-control)] rounded bg-[var(--surface-panel)] text-[var(--text-muted)]"><FileText className="w-12 h-12 mb-4 opacity-40" /><p className="text-lg font-medium text-[var(--text-primary)]">No projects yet</p><p className="text-sm text-[var(--text-secondary)]">Click “New Project” to start building architectures.</p></div>}
      </div>
    </div>
  );
};

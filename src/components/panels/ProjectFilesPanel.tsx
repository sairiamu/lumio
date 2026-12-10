import React, { useCallback, useEffect, useState } from 'react';
import { open } from '@tauri-apps/plugin-dialog';
import { FilePlus2, ExternalLink, Trash2, Save } from 'lucide-react';
import { useCanvasStore } from '../../store/canvasStore';
import { attachProjectFile, createStackSpec, listProjectFiles, openProjectFile, readAbout, removeProjectFile, saveAbout } from '../../services/projectStorage';

type ProjectFile = { path: string; name: string; kind: 'docs' | 'specs' | 'assets' };

export const ProjectFilesPanel: React.FC = () => {
  const projectPath = useCanvasStore((state) => state.projectPath);
  const addToast = useCanvasStore((state) => state.addToast);
  const [about, setAbout] = useState('');
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    if (!projectPath) { setFiles([]); setAbout(''); return; }
    try {
      const [description, entries] = await Promise.all([readAbout(projectPath), listProjectFiles(projectPath)]);
      setAbout(description);
      setFiles(entries);
    } catch (error) { addToast(`Could not read project files: ${error instanceof Error ? error.message : String(error)}`, 'error'); }
  }, [projectPath, addToast]);

  useEffect(() => { void refresh(); }, [refresh]);

  const attach = async (kind: ProjectFile['kind']) => {
    if (!projectPath) return;
    const selected = await open({ multiple: false, directory: false });
    if (typeof selected !== 'string') return;
    try {
      setBusy(true);
      await attachProjectFile(projectPath, selected, kind);
      await refresh();
      addToast('File attached to project', 'success');
    } catch (error) { addToast(`Could not attach file: ${error instanceof Error ? error.message : String(error)}`, 'error'); }
    finally { setBusy(false); }
  };

  const saveDescription = async () => {
    if (!projectPath) return;
    try { setBusy(true); await saveAbout(projectPath, about); addToast('Project description saved', 'success'); }
    catch (error) { addToast(`Could not save about.md: ${error instanceof Error ? error.message : String(error)}`, 'error'); }
    finally { setBusy(false); }
  };

  const removeFile = async (file: ProjectFile) => {
    if (!projectPath || !window.confirm(`Remove ${file.name} from this project?`)) return;
    try { await removeProjectFile(projectPath, `${file.kind}/${file.name}`); await refresh(); addToast('Project file removed', 'success'); }
    catch (error) { addToast(`Could not remove file: ${error instanceof Error ? error.message : String(error)}`, 'error'); }
  };

  const createStack = async () => {
    if (!projectPath) return;
    try { await createStackSpec(projectPath); await refresh(); addToast('specs/stack.json is ready', 'success'); }
    catch (error) { addToast(`Could not create stack.json: ${error instanceof Error ? error.message : String(error)}`, 'error'); }
  };

  if (!projectPath) return <p className="p-4 text-xs text-[var(--text-muted)]">Save this project to a .lumio folder to manage its files.</p>;
  const fieldClass = 'w-full rounded-[var(--borderRadius-sm)] border border-[var(--border-control)] bg-[var(--surface-inset)] px-2 py-1.5 text-xs text-[var(--text-primary)]';
  return <div className="flex flex-col gap-4 p-3 overflow-y-auto">
    <section className="flex flex-col gap-2">
      <h3 className="text-xs font-semibold text-[var(--text-primary)]">about.md</h3>
      <p className="text-[10px] leading-relaxed text-[var(--text-muted)]">A human and agent readable project brief.</p>
      <textarea aria-label="Project description" className={`${fieldClass} min-h-52 resize-y font-mono leading-relaxed`} value={about} onChange={(event) => setAbout(event.target.value)} />
      <button type="button" onClick={() => void saveDescription()} disabled={busy} className="inline-flex items-center justify-center gap-2 rounded border border-[var(--border-control)] px-3 py-2 text-xs text-[var(--text-primary)] disabled:opacity-50"><Save size={14} />Save description</button>
    </section>
    <section className="flex flex-col gap-2 border-t border-[var(--border-default)] pt-3">
      <div className="flex items-center justify-between"><h3 className="text-xs font-semibold text-[var(--text-primary)]">Project files</h3><button type="button" onClick={() => void createStack()} className="text-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]">Create stack spec</button></div>
      <div className="flex gap-1">{(['docs', 'specs', 'assets'] as const).map((kind) => <button key={kind} type="button" disabled={busy} onClick={() => void attach(kind)} className="flex flex-1 items-center justify-center gap-1 rounded border border-[var(--border-control)] px-1 py-1.5 text-[10px] capitalize text-[var(--text-secondary)] disabled:opacity-50"><FilePlus2 size={12} />{kind}</button>)}</div>
      {files.length === 0 ? <p className="text-[10px] text-[var(--text-muted)]">No attached files yet.</p> : <ul className="flex flex-col gap-1">{files.map((file) => <li key={file.path} className="flex items-center gap-1 rounded bg-[var(--surface-raised)] px-2 py-1.5"><span className="min-w-0 flex-1 truncate text-[10px] text-[var(--text-primary)]" title={`${file.kind}/${file.name}`}>{file.kind}/{file.name}</span><button type="button" aria-label={`Open ${file.name}`} onClick={() => void openProjectFile(file.path)} className="rounded p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"><ExternalLink size={12} /></button><button type="button" aria-label={`Remove ${file.name}`} onClick={() => void removeFile(file)} className="rounded p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"><Trash2 size={12} /></button></li>)}</ul>}
    </section>
  </div>;
};

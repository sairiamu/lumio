import { invoke } from '@tauri-apps/api/core';
import { join } from '@tauri-apps/api/path';
import { open as openDialog, save as saveDialog } from '@tauri-apps/plugin-dialog';
import { readDir, readTextFile, remove, rename } from '@tauri-apps/plugin-fs';
import { useState } from 'react';
import { openProject, duplicateProject, sanitizeProjectName, chooseProjectDirectory } from '../services/projectStorage';
import { ensureProjectsDir } from '../utils/projectDir';
import { useFileIO } from './useFileIO';
import { useCanvasStore } from '../store/canvasStore';

export type PackConflictChoice = 'open-existing' | 'import-copy' | 'cancel';
export function parsePackConflictChoice(value: string | null): PackConflictChoice {
  if (value === '1') return 'open-existing';
  if (value === '2') return 'import-copy';
  return 'cancel';
}

export function showPackConflictDialog(projectName: string): Promise<PackConflictChoice> {
  return new Promise((resolve) => {
    const dialog = document.createElement('dialog');
    dialog.setAttribute('aria-labelledby', 'pack-conflict-title');
    dialog.className = 'm-auto w-[min(92vw,30rem)] rounded-[var(--borderRadius-md)] border border-[var(--border-control)] bg-[var(--surface-panel)] p-6 text-[var(--text-primary)] shadow-[var(--elevation-4)] backdrop:bg-[var(--surface-overlay)]';
    dialog.innerHTML = `<h2 id="pack-conflict-title" class="mb-2 text-lg font-semibold">Project already exists</h2><p class="mb-5 text-sm text-[var(--text-secondary)]">“${projectName.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] ?? c))}” is already in your projects. Choose how to continue.</p><div class="flex flex-wrap justify-end gap-2"><button value="cancel" class="rounded border border-[var(--border-control)] px-3 py-2">Cancel</button><button value="open-existing" class="rounded border border-[var(--border-control)] px-3 py-2">Open existing</button><button value="import-copy" class="rounded bg-[var(--accent-primary-default)] px-3 py-2 font-semibold text-[var(--text-on-accent)]">Import as copy</button></div>`;
    const finish = (choice: PackConflictChoice) => { if (typeof dialog.close === 'function') dialog.close(); dialog.remove(); resolve(choice); };
    dialog.addEventListener('click', (event) => {
      const target = event.target;
      if (target instanceof HTMLButtonElement) finish(target.value as PackConflictChoice);
    });
    dialog.addEventListener('cancel', (event) => { event.preventDefault(); finish('cancel'); }, { once: true });
    document.body.append(dialog);
    if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
    dialog.querySelector<HTMLButtonElement>('[value="open-existing"]')?.focus();
  });
}

export function useProjectPack() {
  const [busy, setBusy] = useState(false);
  const fileIO = useFileIO();

  const exportPack = async (projectPath: string | null) => {
    if (!projectPath) { useCanvasStore.getState().addToast('Save the project before exporting a pack.', 'error'); return false; }
    setBusy(true);
    try {
      const folder = projectPath.split(/[\\/]/).pop() ?? 'Project.lumio';
      const destination = await saveDialog({ defaultPath: `${folder.replace(/\.lumio$/i, '')}.lumiopack`, filters: [{ name: 'Lumio Pack', extensions: ['lumiopack'] }] });
      if (!destination || Array.isArray(destination)) return false;
      await invoke('export_pack', { projectDir: projectPath, destFile: destination });
      useCanvasStore.getState().addToast('Project pack exported.', 'success');
      return true;
    } catch (error) {
      useCanvasStore.getState().addToast(`Pack export failed: ${error instanceof Error ? error.message : String(error)}`, 'error');
      return false;
    } finally { setBusy(false); }
  };

  const importPack = async (onImported?: () => void) => {
    setBusy(true);
    let stagingPath: string | null = null;
    try {
      const selected = await openDialog({ multiple: false, filters: [{ name: 'Lumio Pack', extensions: ['lumiopack'] }] });
      if (typeof selected !== 'string') return false;
      const defaultProjectsDir = await ensureProjectsDir();
      const parent = await chooseProjectDirectory(defaultProjectsDir);
      if (!parent) return false;
      const stagingName = `.lumio-import-${globalThis.crypto.randomUUID()}.lumio`;
      stagingPath = await join(parent, stagingName);
      await invoke<string>('import_pack', { packFile: selected, tempDir: stagingPath });
      const imported = await openProject(stagingPath);
      const localDir = await ensureProjectsDir();
      let duplicate: string | null = null;
      for (const entry of await readDir(localDir)) {
        if (!entry.isDirectory || !entry.name.toLowerCase().endsWith('.lumio')) continue;
        const path = await join(localDir, entry.name);
        try {
          const manifest = JSON.parse(await readTextFile(await join(path, 'lumio.json'))) as { projectId?: unknown };
          if (manifest.projectId === imported.manifest.projectId) { duplicate = path; break; }
        } catch { /* skip unrelated invalid folders */ }
      }
      if (duplicate) {
        const choice = await showPackConflictDialog(imported.manifest.name);
        if (choice === 'open-existing') {
          await remove(stagingPath, { recursive: true }); stagingPath = null;
          const opened = await fileIO.loadProject(duplicate); if (opened) onImported?.(); return opened;
        }
        if (choice !== 'import-copy') return false;
        const newName = window.prompt('Name for the imported copy', `${imported.manifest.name} copy`);
        if (!newName?.trim()) return false;
        const copied = await duplicateProject(stagingPath, newName.trim());
        await remove(stagingPath, { recursive: true }); stagingPath = null;
        const opened = await fileIO.loadProject(copied); if (opened) onImported?.(); return opened;
      }
      let targetName = sanitizeProjectName(imported.manifest.name);
      let targetPath = await join(parent, targetName);
      const exists = (await readDir(parent)).some((entry) => entry.isDirectory && entry.name.toLowerCase() === targetName.toLowerCase());
      if (exists) {
        const newName = window.prompt('A folder with this name already exists. Choose a name for the imported project.', `${imported.manifest.name} imported`);
        if (!newName?.trim()) return false;
        targetName = sanitizeProjectName(newName.trim());
        targetPath = await join(parent, targetName);
      }
      await rename(stagingPath, targetPath); stagingPath = null;
      const opened = await fileIO.loadProject(targetPath); if (opened) onImported?.(); return opened;
    } catch (error) {
      useCanvasStore.getState().addToast(`Pack import failed: ${error instanceof Error ? error.message : String(error)}`, 'error');
      return false;
    } finally {
      if (stagingPath) { try { await remove(stagingPath, { recursive: true }); } catch { /* staging cleanup is best effort */ } }
      setBusy(false);
    }
  };

  return { busy, exportPack, importPack };
}

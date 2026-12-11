import { open as openDialog } from '@tauri-apps/plugin-dialog';
import { homeDir, join } from '@tauri-apps/api/path';
import { useCanvasStore } from '../store/canvasStore';
import { showToast } from '../utils/exportUtils';
import { ensureProjectsDir } from '../utils/projectDir';
import { chooseProjectDirectory, createProject, openProject, saveProject as persistProject, convertLegacy } from '../services/projectStorage';
import { splitModel } from '../domains/project';

type ConflictChoice = 'overwrite' | 'reload' | 'copy' | 'cancel';
let retainedDesignFields: Record<string, unknown> = {};

async function askConflict(): Promise<ConflictChoice> {
  const choice = window.prompt('This project changed on disk. Type overwrite, reload, or copy to resolve the conflict.', 'reload');
  if (choice?.toLowerCase() === 'overwrite') return 'overwrite';
  if (choice?.toLowerCase() === 'copy') return 'copy';
  return choice?.toLowerCase() === 'reload' ? 'reload' : 'cancel';
}

export const useFileIO = () => {
  const stateForSave = () => {
    const state = useCanvasStore.getState();
    const docs = splitModel(state);
    return { ...docs, design: { ...docs.design, ...retainedDesignFields, metadata: state.projectMetadata }, manifest: { name: state.projectName, description: state.projectMetadata.description, tags: state.projectMetadata.tags, createdWith: state.projectMetadata.createdWith } };
  };

  const applyOpened = async (path: string) => {
    const opened = await openProject(path);
    const model = opened.model;
    retainedDesignFields = Object.fromEntries(Object.entries(model).filter(([key]) => !['schemaVersion', 'metadata', 'components', 'connections', 'nodes', 'edges', 'freehandStrokes', 'shapeStyle', 'gridStyle', 'defaultPathType', 'presentationLayout', 'isPresenting', 'presentationIndex'].includes(key)));
    const { validateProject } = await import('../utils/semanticValidation');
    useCanvasStore.getState().setActiveValidationResult(validateProject(model.nodes ?? [], model.edges ?? []));
    useCanvasStore.getState().setNodes(model.nodes ?? []);
    useCanvasStore.getState().setEdges(model.edges ?? []);
    useCanvasStore.getState().loadProjectDefaultPathType(model.defaultPathType);
    useCanvasStore.getState().setFreehandStrokes(model.freehandStrokes ?? []);
    useCanvasStore.getState().setShapeStyle(model.shapeStyle);
    useCanvasStore.getState().setGridStyle(model.gridStyle, false);
    useCanvasStore.getState().setProjectMetadata(model.metadata ?? {});
    useCanvasStore.setState({ presentationLayout: model.presentationLayout ?? { schemaVersion: '1.0', nodeOrder: [], background: { preset: 'white' } }, isPresenting: false, presentationIndex: 0, presentation: model.presentation ?? { schemaVersion: '1.0', steps: [] }, playbackStep: null, playbackDescription: '' });
    useCanvasStore.getState().setProjectName(opened.manifest.name);
    useCanvasStore.getState().setProjectPath(path);
    useCanvasStore.getState().setIsDirty(false);
    useCanvasStore.getState().addRecentProject(path);
    useCanvasStore.getState().setExportModalOpen(false);
    opened.warnings.forEach((warning) => useCanvasStore.getState().addToast(warning, 'info'));
    showToast('Project loaded successfully', 'success');
    return opened;
  };

  const saveProject = async (projectName: string, saveAs = false): Promise<boolean> => {
    try {
      let projectPath = useCanvasStore.getState().projectPath;
      let savedName = useCanvasStore.getState().projectName || projectName;
      if (!projectPath || saveAs) {
        if (!projectPath) retainedDesignFields = {};
        const defaultPath = await ensureProjectsDir();
        const parentDir = await chooseProjectDirectory(defaultPath);
        if (!parentDir) return false;
        const name = window.prompt('Project name', projectName);
        if (!name?.trim()) return false;
        savedName = name.trim();
        projectPath = await createProject(parentDir, name, stateForSave());
      } else {
        let result = await persistProject(projectPath, stateForSave());
        if (result.status === 'conflict') {
          const choice = await askConflict();
          if (choice === 'reload') { await applyOpened(projectPath); return true; }
          if (choice === 'copy') {
            const parent = projectPath.replace(/[\\/][^\\/]*$/, '');
            const selected = await chooseProjectDirectory(parent);
            if (!selected) return false;
            const copyName = window.prompt('Save conflict as a new project', `${projectName} copy`);
            if (!copyName?.trim()) return false;
            savedName = copyName.trim();
            projectPath = await createProject(selected, copyName, stateForSave());
          } else if (choice === 'overwrite') {
            result = await persistProject(projectPath, stateForSave(), { overwriteConflicts: true });
          } else return false;
        }
        if (result.status === 'conflict') return false;
      }
      useCanvasStore.getState().setProjectName(savedName);
      useCanvasStore.getState().setProjectPath(projectPath);
      useCanvasStore.getState().setIsDirty(false);
      useCanvasStore.getState().addRecentProject(projectPath);
      showToast('Project saved successfully', 'success');
      return true;
    } catch (err: unknown) {
      console.error('Failed to save project:', err);
      showToast(`Save failed: ${err instanceof Error ? err.message : String(err)}`, 'error');
      return false;
    }
  };

  const loadProject = async (directPath?: string): Promise<boolean> => {
    try {
      let path = directPath;
      if (!path) {
        const defaultPath = await ensureProjectsDir();
        const selected = await openDialog({ defaultPath, directory: true, recursive: true, multiple: false });
        if (typeof selected !== 'string') return false;
        path = selected;
      }
      if (path.toLowerCase().endsWith('.lumio.json')) {
        const parent = path.replace(/[\\/][^\\/]*$/, '') || await join(await homeDir(), 'Lumio');
        const converted = await convertLegacy(path, parent);
        await applyOpened(converted);
        showToast('Legacy project converted and opened', 'success');
      } else await applyOpened(path);
      return true;
    } catch (err: unknown) {
      console.error('Failed to load project:', err);
      showToast(`Load failed: ${err instanceof Error ? err.message : String(err)}`, 'error');
      return false;
    }
  };

  return { saveProject, loadProject, saveAs: () => saveProject(useCanvasStore.getState().projectName, true) };
};

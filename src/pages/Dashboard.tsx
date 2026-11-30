import React, { useEffect, useState } from 'react';
import { Plus, FileText, Clock, ChevronRight } from 'lucide-react';
import { readDir, stat, readFile } from '@tauri-apps/plugin-fs';
import { join } from '@tauri-apps/api/path';
import { ensureProjectsDir } from '../utils/projectDir';
import { useFileIO } from '../hooks/useFileIO';
import { useCanvasStore } from '../store/canvasStore';
import { ProjectTypeModal } from '../components/modals/ProjectTypeModal';

interface ProjectInfo {
  name: string;
  path: string;
  lastModified: Date;
  type: 'elemental-sketch' | 'electrical';
}

interface DashboardProps {
  onProjectSelected: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onProjectSelected }) => {
  const [projects, setProjects] = useState<ProjectInfo[]>([]);
  const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);
  const { loadProject } = useFileIO();
  const {
    setProjectName,
    setNodes,
    setEdges,
    setFreehandStrokes,
    setProjectPath,
    setProjectType,
    setTemplateModalOpen,
    setIsDirty,
    addToast
  } = useCanvasStore();

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const dir = await ensureProjectsDir();
        const entries = await readDir(dir);

        const projectFiles = await Promise.all(
          entries
            .filter(e => e.isFile && e.name.endsWith('.lumio.json'))
            .map(async e => {
              const fullPath = await join(dir, e.name);
              const s = await stat(fullPath);

              let type: 'elemental-sketch' | 'electrical' = 'elemental-sketch';
              try {
                const bytes = await readFile(fullPath);
                const json = JSON.parse(new TextDecoder().decode(bytes));
                type = json.projectType || 'elemental-sketch';
              } catch (err) {
                console.error(`Failed to read project type for ${e.name}`, err);
              }

              return {
                name: e.name.replace('.lumio.json', ''),
                path: fullPath,
                lastModified: s.mtime || new Date(),
                type
              };
            })
        );

        setProjects(projectFiles.sort((a, b) => b.lastModified.getTime() - a.lastModified.getTime()));
      } catch (error) {
        console.error('Failed to fetch projects:', error);
        addToast('Failed to load projects list', 'error');
      }
    };

    fetchProjects();
  }, [addToast]);

  const handleNewProject = () => {
    setIsTypeModalOpen(true);
  };

  const handleTypeSelect = (type: 'elemental-sketch' | 'electrical') => {
    setProjectName('Untitled Project');
    setNodes([]);
    setEdges([]);
    setFreehandStrokes([]);
    setProjectPath(null);
    setProjectType(type);
    setIsDirty(false);
    setIsTypeModalOpen(false);

    if (type === 'elemental-sketch') {
      setTemplateModalOpen(true);
    }

    onProjectSelected();
  };

  const handleOpenProject = async (path: string) => {
    const success = await loadProject(path);
    if (success) {
      onProjectSelected();
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)] p-8 overflow-y-auto">
      {/* Header */}
      <div className="max-w-6xl mx-auto flex justify-between items-center mb-12 relative z-10">
        <div>
          <h1 className="text-3xl font-bold font-sora mb-2">Lumio Studio</h1>
          <p className="text-[var(--text-muted)] font-inter text-sm">System Design & Simulation Workbench</p>
        </div>
        <button
          onClick={handleNewProject}
          className="flex items-center gap-2 px-6 py-3 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white rounded font-semibold transition-all shadow"
          aria-label="New Project"
        >
          <Plus className="w-5 h-5" />
          New Project
        </button>
      </div>

      {/* Grid */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
        {projects.map((project) => (
          <div
            key={project.path}
            onClick={() => handleOpenProject(project.path)}
            className="bg-[var(--bg-surface)] border border-[var(--border-default)] p-6 rounded hover:border-[var(--accent-primary)] hover:bg-[var(--bg-elevated)] transition-all cursor-pointer group flex flex-col h-full"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 rounded bg-[var(--bg-elevated)] text-[var(--accent-primary)] group-hover:scale-105 transition-transform">
                <FileText className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold px-2 py-1 rounded bg-[var(--bg-elevated)] text-[var(--text-muted)] uppercase tracking-wider">
                {project.type === 'elemental-sketch' ? 'System Diagram' : 'Electrical'}
              </span>
            </div>

            <h3 className="text-lg font-semibold mb-1 truncate">{project.name}</h3>

            <div className="flex items-center gap-2 text-[var(--text-muted)] text-sm mb-6">
              <Clock className="w-4 h-4" />
              <span>{project.lastModified.toLocaleDateString()}</span>
            </div>

            <div className="mt-auto flex items-center justify-between text-[var(--accent-primary)] text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
              <span>Open project</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        ))}

        {projects.length === 0 && (
          <div className="col-span-full py-32 flex flex-col items-center justify-center border border-dashed border-[var(--border-default)] rounded text-[var(--text-muted)]">
            <FileText className="w-12 h-12 mb-4 opacity-20" />
            <p className="text-lg font-medium">No projects yet</p>
            <p className="text-sm">Click "New Project" to start building architectures.</p>
          </div>
        )}
      </div>

      <ProjectTypeModal
        isOpen={isTypeModalOpen}
        onClose={() => setIsTypeModalOpen(false)}
        onSelect={handleTypeSelect}
      />
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import {
  X,
  Layout,
  Trash2,
  Server,
  GitBranch,
  Database,
  GraduationCap,
  Columns,
  Star,
  Boxes,
  Smartphone,
  GitPullRequest,
  Table,
  Cloud,
  Presentation,
  Terminal,
  Users,
  Map,
  ShieldAlert,
  LucideIcon
} from 'lucide-react';
import { useCanvasStore } from '../../store/canvasStore';
import { BUILT_IN_TEMPLATES, Template } from '../../data/templates';
import { useReactFlow } from '@xyflow/react';
import { useUiStore } from '../../store/uiStore';
import { ScrollArea } from '../../design/primitives/ScrollArea';

const IconMap: Record<string, LucideIcon> = {
  Server,
  GitBranch,
  Database,
  GraduationCap,
  Columns,
  Star,
  Boxes,
  Smartphone,
  GitPullRequest,
  Table,
  Cloud,
  Presentation,
  Terminal,
  Users,
  Map,
  ShieldAlert,
};

export const TemplateModal: React.FC = () => {
  const {
    nodes,
    edges,
    setNodes,
    setEdges,
    resetProjectDefaultPathType,
    isDirty,
    setProjectName,
    customTemplates,
    deleteCustomTemplate,
    setIsDirty,
  } = useCanvasStore();
  const isTemplateModalOpen = useUiStore((s) => s.isTemplateModalOpen);
  const setTemplateModalOpen = useUiStore((s) => s.setTemplateModalOpen);
  const isHelpModalOpen = useUiStore((s) => s.isHelpModalOpen);

  const { fitView } = useReactFlow();
  const [activeCategory, setActiveCategory] = useState('All');

  // Handle first launch
  useEffect(() => {
    const launched = localStorage.getItem('lumio-launched');
    const helpSeen = localStorage.getItem('lumio-help-seen');
    if (!launched && helpSeen === 'true' && !isHelpModalOpen) {
      setTemplateModalOpen(true);
      localStorage.setItem('lumio-launched', 'true');
    }
  }, [setTemplateModalOpen, isHelpModalOpen]);

  if (!isTemplateModalOpen) return null;

  const categories = ['All', 'Architecture', 'Mobile', 'DevOps', 'Database', 'Cloud', 'Business', 'Education', 'Custom'];

  const allTemplates = [...BUILT_IN_TEMPLATES, ...customTemplates];
  const filteredTemplates = activeCategory === 'All'
    ? allTemplates
    : allTemplates.filter(t => t.category === (activeCategory === 'Custom' ? 'Custom' : activeCategory));

  const handleUseTemplate = (template: Template) => {
    if ((nodes.length > 0 || edges.length > 0) && isDirty) {
      if (!window.confirm('Replace current canvas? All unsaved changes will be lost.')) {
        return;
      }
    }

    setNodes(template.nodes);
    setEdges(template.edges);
    resetProjectDefaultPathType();
    setProjectName(template.name);
    setIsDirty(false);
    setTemplateModalOpen(false);

    setTimeout(() => {
      fitView({ duration: 800 });
    }, 100);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--surface-overlay)] p-4 animate-in fade-in duration-300">
      <div className="w-full max-w-4xl max-h-[80vh] flex flex-col rounded-[var(--borderRadius-xl)] shadow-[var(--elevation-4)] overflow-hidden border border-[var(--border-control)] bg-[var(--surface-panel)] text-[var(--text-primary)]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--border-default)] flex items-center justify-between bg-[var(--surface-raised)]">
          <div className="flex items-center gap-3">
            <Layout className="w-5 h-5 text-[var(--accent-primary-default)]" />
            <h2 className="font-sora font-semibold text-lg text-[var(--text-primary)]">Starter Templates</h2>
          </div>
          <button aria-label="Close templates"
            onClick={() => setTemplateModalOpen(false)}
            className="p-2 hover:bg-[var(--surface-inset)] rounded-full transition-colors text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-48 border-r border-[var(--border-default)] p-4 flex flex-col gap-1">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`text-left px-3 py-2 rounded-lg text-sm transition-all ${
                  activeCategory === cat
                    ? 'bg-[var(--accent-primary-default)] text-[var(--text-on-accent)] font-medium shadow-[var(--elevation-1)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Grid */}
          <ScrollArea className="flex-1 p-6 bg-[var(--surface-canvas)]">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTemplates.map(template => {
                const IconComponent = IconMap[template.thumbnail] || Star;
                return (
                  <div
                    key={template.id}
                    className="group relative bg-[var(--surface-raised)] border border-[var(--border-control)] hover:border-[var(--border-focus)] transition-all duration-300 rounded-xl p-4 flex flex-col items-center text-center cursor-default"
                  >
                    <div className="absolute top-2 right-2 flex gap-1 items-center">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[var(--accent-primary-subtle)] text-[var(--accent-primary-default)] border border-[var(--border-default)]">
                        {template.nodes.length} nodes
                      </span>
                    </div>

                    <div className="mb-4 transform group-hover:scale-110 transition-transform duration-300 text-[var(--accent-primary-default)]">
                      <IconComponent size={44} strokeWidth={1.5} />
                    </div>

                    <h3 className="font-bold text-[var(--text-primary)] mb-0.5 line-clamp-2 w-full px-2" title={template.name}>{template.name}</h3>

                    <div className="mb-3">
                      <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--text-muted)] border border-[var(--border-default)]">
                        {template.category}
                      </span>
                    </div>

                    <p className="text-xs text-[var(--text-secondary)] line-clamp-2 mb-4 h-8 leading-relaxed">
                      {template.description}
                    </p>

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-[var(--surface-overlay)] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl">
                      <button
                        onClick={() => handleUseTemplate(template)}
                        className="bg-[var(--accent-primary-default)] text-[var(--text-on-accent)] px-4 py-2 rounded-lg font-bold text-sm shadow-[var(--elevation-2)] transform translate-y-2 group-hover:translate-y-0 transition-all duration-300"
                      >
                        Use Template
                      </button>

                      {customTemplates.some(ct => ct.id === template.id) && (
                         <button
                         onClick={(e) => {
                           e.stopPropagation();
                           deleteCustomTemplate(template.id);
                         }}
                         className="absolute top-2 right-2 p-1.5 bg-red-500/20 hover:bg-red-500 text-red-500 hover:text-white rounded-md transition-all"
                         title="Delete Template"
                       >
                         <Trash2 className="w-4 h-4" />
                       </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {filteredTemplates.length === 0 && (
              <div className="col-span-full py-12 text-center text-[var(--text-muted)]">
                  No templates found in this category.
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Footer for Custom Templates */}
        <div className="px-6 py-4 border-t border-[var(--border-default)] flex justify-end bg-[var(--surface-raised)]">
          <button
            onClick={() => {
              const name = window.prompt('Enter template name:');
              if (name) {
                const { nodes, edges } = useCanvasStore.getState();
                const newTemplate: Template = {
                  id: `custom_${Date.now()}`,
                  name,
                  description: 'Custom user template',
                  category: 'Custom',
                  thumbnail: 'Star',
                  nodes: JSON.parse(JSON.stringify(nodes)),
                  edges: JSON.parse(JSON.stringify(edges)),
                };
                useCanvasStore.getState().addCustomTemplate(newTemplate);
              }
            }}
            className="text-xs font-medium text-[var(--accent-primary-default)] hover:underline"
          >
            + Save current as template
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useRef, useEffect } from 'react';
import { useCanvasStore } from '../../store/canvasStore';
import {
  Database,
  User,
  Monitor,
  Cloud,
  Globe,
  Box,
  Layers,
  Cpu,
  Server,
  HardDrive,
  Share2,
  Zap,
  ChevronDown
} from 'lucide-react';
import { SemanticCategory, SemanticMetadata, SEMANTIC_CATEGORIES } from '../../types/semantic';
import { Plate, Key } from '../../design/primitives';

const SEMANTIC_ICONS: Record<SemanticCategory, React.ElementType> = {
  user: User,
  client: Monitor,
  service: Layers,
  api: Globe,
  database: Database,
  cache: Zap,
  queue: Share2,
  storage: HardDrive,
  cloud_resource: Cloud,
  device: Cpu,
  external_system: Server,
  generic: Box,
};

const SEMANTIC_DISPLAY_NAMES: Record<SemanticCategory, string> = {
  user: 'User',
  client: 'Client',
  service: 'Service',
  api: 'API',
  database: 'Database',
  cache: 'Cache',
  queue: 'Queue',
  storage: 'Storage',
  cloud_resource: 'Cloud',
  device: 'Device',
  external_system: 'System',
  generic: 'Generic',
};

export const SemanticIdentity: React.FC = () => {
  const { nodes, selectedNodeIds, updateNodeData } = useCanvasStore();
  const selectedNode = nodes.find((n) => selectedNodeIds.includes(n.id));
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const selectorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectorRef.current && !selectorRef.current.contains(event.target as Node)) {
        setIsSelectorOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!selectedNode) return null;

  const semantic = selectedNode.data.semantic;
  const category = semantic?.category || 'generic';
  const tech = semantic?.metadata?.technology;
  const env = semantic?.metadata?.environment as string | undefined;
  const description = selectedNode.data.description;

  const Icon = SEMANTIC_ICONS[category] || Box;

  const handleCategoryChange = (cat: SemanticCategory) => {
    updateNodeData(selectedNode.id, {
      semantic: {
        category: cat,
        metadata: semantic?.metadata || {}
      }
    });
    setIsSelectorOpen(false);
  };

  const handleEnvChange = (newEnv: SemanticMetadata['environment']) => {
    updateNodeData(selectedNode.id, {
      semantic: {
        category,
        metadata: {
          ...(semantic?.metadata || {}),
          environment: newEnv
        }
      }
    });
  };

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    updateNodeData(selectedNode.id, {
      description: e.target.value
    });
  };

  const handleTechChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateNodeData(selectedNode.id, {
      semantic: {
        category,
        metadata: {
          ...(semantic?.metadata || {}),
          technology: e.target.value
        }
      }
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 mb-1">
        <Plate className="flex items-center gap-2 w-full">
          <Icon size={14} className="text-[var(--accent-primary-default)]" />
          <span>Semantic Identity</span>
        </Plate>
      </div>

      <div className="flex flex-col gap-4 p-3.5 rounded-[var(--borderRadius-lg)] bg-[var(--surface-inset)] border border-[var(--border-default)]">
        {/* Basic Info Grid */}
        <div className="grid grid-cols-[80px_1fr] gap-y-3 items-center">
          <span className="text-[9px] font-bold uppercase tracking-widest text-[var(--text-muted)] font-mono">Type</span>
          <div className="relative" ref={selectorRef}>
            <button
              onClick={() => setIsSelectorOpen(!isSelectorOpen)}
              className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--accent-primary-default)] uppercase tracking-wider hover:opacity-80 transition-opacity"
            >
              {SEMANTIC_DISPLAY_NAMES[category]}
              <ChevronDown size={10} className={`transition-transform ${isSelectorOpen ? 'rotate-180' : ''}`} />
            </button>

            {isSelectorOpen && (
              <div className="absolute top-full left-0 mt-2 p-1.5 rounded-[var(--borderRadius-xl)] bg-[var(--surface-panel)] border border-[var(--border-default)] shadow-[var(--elevation-3)] z-[100] w-44 max-h-48 overflow-y-auto custom-scrollbar">
                {SEMANTIC_CATEGORIES.map((cat) => {
                  const CatIcon = SEMANTIC_ICONS[cat] || Box;
                  return (
                    <button
                      key={cat}
                      onClick={() => handleCategoryChange(cat)}
                      className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-[var(--borderRadius-md)] text-[9px] font-bold uppercase transition-colors ${
                        category === cat ? 'bg-[var(--accent-primary-default)] text-white' : 'hover:bg-[var(--surface-raised)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <CatIcon size={12} />
                      {SEMANTIC_DISPLAY_NAMES[cat]}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <span className="text-[9px] font-bold uppercase tracking-widest text-[var(--text-muted)] font-mono">Stack</span>
          <input
            type="text"
            value={tech || ''}
            onChange={handleTechChange}
            placeholder="e.g. React, Node.js"
            className="bg-[var(--surface-panel)] border border-[var(--border-default)] rounded-[var(--borderRadius-sm)] px-2 py-1 text-[11px] font-medium text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--border-focus)] transition-colors"
          />

          <span className="text-[9px] font-bold uppercase tracking-widest text-[var(--text-muted)] font-mono">Env</span>
          <div className="flex gap-1">
            {(['development', 'staging', 'production', 'infrastructure'] as const).map((e) => (
              <button
                key={e}
                onClick={() => handleEnvChange(env === e ? undefined : e)}
                title={e}
                className={`w-6 h-5 rounded-[var(--borderRadius-xs)] text-[7px] font-black uppercase transition-all border flex items-center justify-center ${
                  env === e
                    ? 'bg-[var(--accent-primary-default)] border-[var(--accent-primary-default)] text-white shadow-xs'
                    : 'bg-[var(--surface-panel)] border-[var(--border-default)] text-[var(--text-muted)] hover:bg-[var(--surface-raised)]'
                }`}
              >
                {e.slice(0, 1)}
              </button>
            ))}
            {!env && <span className="text-[8px] text-[var(--text-muted)] italic ml-1 self-center">None</span>}
          </div>
        </div>

        {/* Description Field */}
        <div className="flex flex-col gap-2 pt-3 border-t border-[var(--border-subtle)]">
          <label className="text-[9px] font-bold uppercase tracking-widest text-[var(--text-muted)] font-mono">
            Description
          </label>
          <textarea
            value={description || ''}
            onChange={handleDescriptionChange}
            placeholder="What does this component do?"
            className="w-full bg-[var(--surface-panel)] border border-[var(--border-default)] rounded-[var(--borderRadius-sm)] px-2.5 py-2 text-[10px] text-[var(--text-primary)] leading-relaxed placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)] transition-colors resize-none h-16 custom-scrollbar"
          />
        </div>
      </div>
    </div>
  );
};

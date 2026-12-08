import React, { useState, useEffect, useRef } from 'react';
import { Plus, Minus, Maximize, Grid3X3, Undo2, Redo2, LayoutDashboard, Map, Square, Rows, Zap, ArrowRight, ArrowDown, Spline } from 'lucide-react';
import { useCanvasStore } from '../../store/canvasStore';
import { useUiStore } from '../../store/uiStore';
import { useReactFlow, useViewport, Node } from '@xyflow/react';
import { autoLayout, autoLayoutSelected } from '../../utils/layoutUtils';
import { NodeData } from '../../types';

export interface CanvasControlsProps {}

export const CanvasControls: React.FC<CanvasControlsProps> = () => {
  const {
    isGridEnabled,
    gridStyle,
    setGridStyle,
    defaultPathType,
    setDefaultPathType,
    toggleGrid,
    undo,
    redo,
    past,
    future,
    nodes,
    edges,
    setNodes,
    pushHistory,
    animationsEnabled,
    toggleAnimations,
    selectedNodeIds,
    preferredLayoutDirection,
    setPreferredLayoutDirection,
    setCurrentLayoutPreset
  } = useCanvasStore();
  const isMinimapOpen = useUiStore((s) => s.isMinimapOpen);
  const toggleMinimap = useUiStore((s) => s.toggleMinimap);
  const { zoomIn, zoomOut, fitView, setViewport, getViewport } = useReactFlow();
  const { zoom } = useViewport();

  const [showGridOptions, setShowGridOptions] = useState(false);
  const [showLayoutOptions, setShowLayoutOptions] = useState(false);
  const gridButtonRef = useRef<HTMLDivElement>(null);
  const layoutButtonRef = useRef<HTMLDivElement>(null);

  const displayZoom = Math.round((zoom ?? 1) * 100);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (gridButtonRef.current && !gridButtonRef.current.contains(event.target as globalThis.Node)) {
        setShowGridOptions(false);
      }
      if (layoutButtonRef.current && !layoutButtonRef.current.contains(event.target as globalThis.Node)) {
        setShowLayoutOptions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleFitView = () => {
    const viewport = getViewport();
    if (viewport) {
      fitView({ padding: useCanvasStore.getState().preferredLayoutDirection ? 0.25 : 0.2, duration: 300 });
    } else {
      setViewport({ x: 0, y: 0, zoom: 1 }, { duration: 0 });
    }
  };

  const handleAutoLayout = () => {
    const { currentLayoutPreset } = useCanvasStore.getState();
    pushHistory();
    const laid = selectedNodeIds && selectedNodeIds.length > 0
      ? autoLayoutSelected(nodes, edges, selectedNodeIds, preferredLayoutDirection, currentLayoutPreset)
      : autoLayout(nodes, edges, preferredLayoutDirection, currentLayoutPreset);
    setNodes(laid as Node<NodeData>[]);
    setTimeout(() => {
      if (selectedNodeIds && selectedNodeIds.length > 0) {
        const selNodes = (laid as Node<NodeData>[]).filter(n => selectedNodeIds.includes(n.id));
        fitView({ nodes: selNodes, duration: 400, padding: 0.25 });
      } else {
        fitView({ padding: 0.25, duration: 400 });
      }
    }, 50);
  };

  const handleLayoutContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setShowLayoutOptions(true);
  };

  const handleGridContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setShowGridOptions(true);
  };

  return (
    <div className="absolute bottom-6 left-6 flex items-center gap-2 z-30">
      <div className="glass-panel p-1 flex items-center gap-1">
        <button
          onClick={undo}
          disabled={past.length === 0}
          className={`p-1.5 rounded-md transition-colors ${past.length === 0 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-white/10 text-text-muted hover:text-text'}`}
          aria-label="Undo"
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <button
          onClick={redo}
          disabled={future.length === 0}
          className={`p-1.5 rounded-md transition-colors ${future.length === 0 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-white/10 text-text-muted hover:text-text'}`}
          aria-label="Redo"
        >
          <Redo2 className="w-4 h-4" />
        </button>
      </div>

      <div className="glass-panel p-1 flex items-center gap-1">
        <button
          onClick={() => zoomOut({ duration: 200 })}
          className="p-1.5 hover:bg-white/10 rounded-md transition-colors text-text-muted hover:text-text"
          aria-label="Zoom out"
        >
          <Minus className="w-4 h-4" />
        </button>
        <div className="w-10 text-center text-[11px] font-mono font-medium text-text">
          {displayZoom}%
        </div>
        <button
          onClick={() => zoomIn({ duration: 200 })}
          className="p-1.5 hover:bg-white/10 rounded-md transition-colors text-text-muted hover:text-text"
          aria-label="Zoom in"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div className="relative" ref={layoutButtonRef}>
        <button
          onClick={handleAutoLayout}
          onContextMenu={handleLayoutContextMenu}
          className="glass-panel p-2.5 text-text-muted hover:text-text"
          aria-label="Auto Layout"
          title="Right-click for layout direction"
        >
          <LayoutDashboard className="w-4 h-4" />
        </button>

        {showLayoutOptions && (
          <div className="absolute bottom-full left-0 mb-2 glass-panel p-2 flex flex-col gap-1 shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-200 min-w-[160px]">
            <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-text-muted border-b border-white/5 mb-1">
              Direction
            </div>
            <button
              onClick={() => {
                setPreferredLayoutDirection('LR');
                setShowLayoutOptions(false);
              }}
              className={`p-1.5 rounded-lg transition-all flex items-center gap-2 text-xs text-text ${preferredLayoutDirection === 'LR' ? 'bg-accent/20 ring-1 ring-accent font-medium' : 'hover:bg-white/10'}`}
            >
              <ArrowRight className="w-3.5 h-3.5" />
              Left → Right
            </button>
            <button
              onClick={() => {
                setPreferredLayoutDirection('TB');
                setShowLayoutOptions(false);
              }}
              className={`p-1.5 rounded-lg transition-all flex items-center gap-2 text-xs text-text ${preferredLayoutDirection === 'TB' ? 'bg-accent/20 ring-1 ring-accent font-medium' : 'hover:bg-white/10'}`}
            >
              <ArrowDown className="w-3.5 h-3.5" />
              Top → Bottom
            </button>

            <div className="px-2 py-1 mt-2 text-[10px] font-bold uppercase tracking-wider text-text-muted border-b border-white/5 mb-1">
              Presets
            </div>
            {[
              { id: 'architecture-flow', label: 'Architecture Flow' },
              { id: 'top-down', label: 'Top Down' },
              { id: 'compact', label: 'Compact' },
              { id: 'presentation', label: 'Presentation' }
            ].map((preset) => (
              <button
                key={preset.id}
                onClick={() => {
                  setCurrentLayoutPreset(preset.id as any);
                  setShowLayoutOptions(false);
                }}
                className={`p-1.5 rounded-lg transition-all text-left text-xs text-text ${useCanvasStore.getState().currentLayoutPreset === preset.id ? 'bg-accent/20 ring-1 ring-accent font-medium' : 'hover:bg-white/10'}`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="relative" ref={gridButtonRef}>
        <button
          onClick={toggleGrid}
          onContextMenu={handleGridContextMenu}
          className={`glass-panel p-2.5 transition-all ${isGridEnabled ? 'text-accent shadow-lg' : 'text-text-muted'}`}
          aria-label="Toggle grid"
          title="Right-click for grid styles"
        >
          <Grid3X3 className="w-4 h-4" />
        </button>

        {showGridOptions && (
          <div className="absolute bottom-full left-0 mb-2 glass-panel p-2 grid grid-cols-2 gap-2 shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-200">
            {[
              { id: 'lines', icon: Rows, label: 'Lines' },
              { id: 'plain', icon: Square, label: 'Plain' },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => {
                  setGridStyle(opt.id as any);
                  setShowGridOptions(false);
                }}
                className={`p-2 rounded-lg transition-all flex flex-col items-center justify-center gap-1 ${gridStyle === opt.id ? 'ring-2 ring-accent bg-accent/20' : 'hover:bg-white/10'}`}
                title={opt.label}
                aria-label={opt.label}
              >
                <opt.icon className="w-4 h-4 text-text" />
                <span className="text-[9px] text-text-muted">{opt.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <label className="glass-panel flex items-center gap-1.5 px-2 py-1.5 text-text-muted" title="Default line type for new connections">
        <Spline className="w-4 h-4 shrink-0" />
        <select
          aria-label="Default connection line type"
          value={defaultPathType === 'default' ? 'bezier' : defaultPathType}
          onChange={(event) => setDefaultPathType(event.target.value as import('../../types').EdgePathType)}
          className="max-w-28 bg-transparent text-[10px] text-[var(--text-primary)] outline-none"
        >
          <option value="bezier">Curved</option>
          <option value="smoothstep">Rounded step</option>
          <option value="step">Sharp step</option>
          <option value="straight">Straight</option>
        </select>
      </label>

      <button
        onClick={handleFitView}
        className="glass-panel p-2.5 text-text-muted hover:text-text"
        aria-label="Fit view"
      >
        <Maximize className="w-4 h-4" />
      </button>

      <button
        onClick={toggleMinimap}
        className={`glass-panel p-2.5 transition-all ${isMinimapOpen ? 'bg-accent text-white shadow-lg border-accent' : 'text-text-muted hover:text-text'}`}
        title="Toggle Minimap"
        aria-label="Toggle Minimap"
      >
        <Map className="w-4 h-4" />
      </button>

      <button
        onClick={toggleAnimations}
        className={`glass-panel p-2.5 transition-all ${animationsEnabled ? 'text-accent shadow-lg ring-1 ring-accent/20' : 'text-text-muted hover:text-text'}`}
        title="Toggle Animations"
        aria-label="Toggle Animations"
      >
        <Zap className={`w-4 h-4 ${animationsEnabled ? 'fill-accent' : ''}`} />
      </button>
    </div>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import { Plus, Minus, Maximize, Grid3X3, Undo2, Redo2, LayoutDashboard, Map, Square, Rows, Zap, Spline } from 'lucide-react';
import { useCanvasStore } from '../../store/canvasStore';
import { useUiStore } from '../../store/uiStore';
import { useReactFlow, useViewport, Node } from '@xyflow/react';
import { autoLayout, SmartLayoutMode, SmartLayoutDirection } from '../../utils/layoutUtils';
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
    setEdges,
    pushHistory,
    animationsEnabled,
    toggleAnimations,
    selectedNodeIds,
    preferredLayoutDirection,
  } = useCanvasStore();
  const isMinimapOpen = useUiStore((s) => s.isMinimapOpen);
  const toggleMinimap = useUiStore((s) => s.toggleMinimap);
  const { zoomIn, zoomOut, fitView, setViewport, getViewport } = useReactFlow();
  const { zoom } = useViewport();

  const [showGridOptions, setShowGridOptions] = useState(false);
  const [showLayoutOptions, setShowLayoutOptions] = useState(false);
  const [layoutMode, setLayoutMode] = useState<SmartLayoutMode>('tidy');
  const [layoutDirection, setLayoutDirection] = useState<SmartLayoutDirection>('AUTO');
  const [layoutPreview, setLayoutPreview] = useState<Node<NodeData>[] | null>(null);
  const [layoutProgress, setLayoutProgress] = useState(0);
  const layoutRequest = useRef(0);
  const previewOriginal = useRef<Node<NodeData>[] | null>(null);
  const previewOriginalEdges = useRef(edges);
  const historyBeforePreview = useRef(useCanvasStore.getState().past);
  const futureBeforePreview = useRef(useCanvasStore.getState().future);
  const dirtyBeforePreview = useRef(useCanvasStore.getState().isDirty);
  const gridButtonRef = useRef<HTMLDivElement>(null);
  const layoutButtonRef = useRef<HTMLDivElement>(null);

  const displayZoom = Math.round((zoom ?? 1) * 100);
  const controlClass = 'glass-panel h-10 w-10 shrink-0 flex items-center justify-center rounded-[var(--borderRadius-xs)] transition-colors text-text-muted hover:text-text disabled:opacity-40 disabled:cursor-not-allowed';
  const dropdownClass = 'glass-panel h-10 flex items-center gap-2 rounded-[var(--borderRadius-xs)] px-2 text-text-muted';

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

  const handleAutoLayout = async () => {
    const { currentLayoutPreset } = useCanvasStore.getState();
    const requestId = ++layoutRequest.current;
    setLayoutProgress(0.05);
    const selectedIds = selectedNodeIds?.length ? selectedNodeIds : undefined;
    const laid = await autoLayout(nodes, edges, layoutDirection, currentLayoutPreset, {
      mode: layoutMode,
      selectedIds,
      cancelled: () => requestId !== layoutRequest.current,
      onProgress: setLayoutProgress,
    });
    if (requestId !== layoutRequest.current) return;
    setLayoutProgress(0);
    previewOriginal.current = nodes;
    previewOriginalEdges.current = edges;
    historyBeforePreview.current = useCanvasStore.getState().past;
    futureBeforePreview.current = useCanvasStore.getState().future;
    dirtyBeforePreview.current = useCanvasStore.getState().isDirty;
    pushHistory();
    setNodes(laid.nodes.map((node) => ({ ...node, className: `${node.className ?? ''} layout-animate`.trim() })));
    setEdges(laid.edges);
    setLayoutPreview(laid.nodes);
  };

  const applyLayoutPreview = () => {
    if (!layoutPreview) return;
    window.setTimeout(() => setNodes(useCanvasStore.getState().nodes.map((node) => ({ ...node, className: (node.className ?? '').replace(/\blayout-animate\b/g, '').trim() }))), 320);
    previewOriginal.current = null;
    setLayoutPreview(null);
    setShowLayoutOptions(false);
    setTimeout(() => fitView({ padding: 0.25, duration: 300 }), 20);
  };

  const cancelLayoutPreview = () => {
    layoutRequest.current++;
    if (previewOriginal.current) {
      setNodes(previewOriginal.current);
      setEdges(previewOriginalEdges.current);
      useCanvasStore.setState({ past: historyBeforePreview.current, future: futureBeforePreview.current, isDirty: dirtyBeforePreview.current });
    }
    previewOriginal.current = null;
    setLayoutPreview(null);
    setLayoutProgress(0);
  };

  const toggleSelectedLocks = () => {
    if (!selectedNodeIds.length) return;
    pushHistory();
    const selected = new Set(selectedNodeIds);
    const shouldLock = nodes.some((node) => selected.has(node.id) && !node.data.layoutLocked);
    setNodes(nodes.map((node) => selected.has(node.id) ? { ...node, data: { ...node.data, layoutLocked: shouldLock } } : node));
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
    <div className="absolute bottom-6 left-6 flex items-center gap-1 z-30">
      <div className="flex items-center gap-1">
        <button
          onClick={undo}
          disabled={past.length === 0}
          className={controlClass}
          aria-label="Undo"
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <button
          onClick={redo}
          disabled={future.length === 0}
          className={controlClass}
          aria-label="Redo"
        >
          <Redo2 className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={() => zoomOut({ duration: 200 })}
          className={controlClass}
          aria-label="Zoom out"
        >
          <Minus className="w-4 h-4" />
        </button>
        <div className="h-10 min-w-10 flex items-center justify-center text-[11px] font-mono font-medium text-text">
          {displayZoom}%
        </div>
        <button
          onClick={() => zoomIn({ duration: 200 })}
          className={controlClass}
          aria-label="Zoom in"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div className="relative" ref={layoutButtonRef}>
        <button
          onClick={() => setShowLayoutOptions((visible) => !visible)}
          onContextMenu={handleLayoutContextMenu}
          className={controlClass}
          aria-label="Smart layout options"
          title="Smart layout"
        >
          <LayoutDashboard className="w-4 h-4" />
        </button>

        {showLayoutOptions && (
          <div className="absolute bottom-full left-0 mb-2 glass-panel p-2 flex flex-col gap-1 shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-200 min-w-[160px]">
            <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-text-muted">Mode</div>
            {([{ id: 'tidy', label: 'Tidy (keep close)' }, { id: 'full', label: 'Full re-layout' }] as const).map((item) => <button key={item.id} onClick={() => setLayoutMode(item.id)} className={`p-1.5 rounded-lg text-left text-xs text-text ${layoutMode === item.id ? 'bg-accent/20 ring-1 ring-accent' : 'hover:bg-white/10'}`}>{item.label}</button>)}
            <div className="px-2 py-1 mt-1 text-[10px] font-bold uppercase tracking-wider text-text-muted">Direction</div>
            {([{ id: 'AUTO', label: 'Automatic' }, { id: 'LR', label: 'Left → Right' }, { id: 'TB', label: 'Top → Bottom' }] as const).map((item) => <button key={item.id} onClick={() => setLayoutDirection(item.id)} className={`p-1.5 rounded-lg text-left text-xs text-text ${layoutDirection === item.id ? 'bg-accent/20 ring-1 ring-accent' : 'hover:bg-white/10'}`}>{item.label}</button>)}
            <div className="px-2 py-1 mt-1 text-[10px] font-bold uppercase tracking-wider text-text-muted">Scope</div>
            <span className="px-2 text-[10px] text-text-muted">{selectedNodeIds.length ? `${selectedNodeIds.length} selected (kept as a block)` : 'Whole board'}</span>
            <button onClick={toggleSelectedLocks} disabled={!selectedNodeIds.length} className="p-1.5 rounded-lg text-left text-xs text-text disabled:opacity-40 hover:bg-white/10">{selectedNodeIds.length && nodes.filter((node) => selectedNodeIds.includes(node.id)).every((node) => node.data.layoutLocked) ? 'Unlock selection' : 'Lock selection'}</button>
            {layoutProgress > 0 && <div className="flex items-center gap-1 px-2 text-[10px] text-text-muted"><span>Preparing preview… {Math.round(layoutProgress * 100)}%</span><button onClick={cancelLayoutPreview} className="underline">Cancel</button></div>}
            {layoutPreview ? <div className="flex gap-1"><button onClick={applyLayoutPreview} className="flex-1 p-1.5 rounded bg-accent/20 text-xs text-text">Keep layout</button><button onClick={cancelLayoutPreview} className="p-1.5 rounded text-xs text-text hover:bg-white/10">Cancel</button></div> : <button onClick={handleAutoLayout} className="p-1.5 rounded-lg bg-accent/20 text-xs text-text">Preview layout</button>}
          </div>
        )}
      </div>

      <div className="relative" ref={gridButtonRef}>
        <button
          onClick={toggleGrid}
          onContextMenu={handleGridContextMenu}
          className={`${controlClass} ${isGridEnabled ? 'border-[var(--accent-primary-default)] bg-[var(--accent-primary-default)]/10 text-[var(--accent-primary-default)]' : ''}`}
          aria-label={isGridEnabled ? 'Grid on' : 'Grid off'}
          aria-pressed={isGridEnabled}
          title={`${isGridEnabled ? 'Grid on' : 'Grid off'} · Click to toggle; right-click for grid options`}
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

      <label className={dropdownClass} title="Default line type for new connections">
        <Spline className="w-4 h-4 shrink-0" />
        <select
          aria-label="Default connection line type"
          value={defaultPathType === 'default' ? 'bezier' : defaultPathType}
          onChange={(event) => setDefaultPathType(event.target.value as import('../../types').EdgePathType)}
          className="max-w-28 h-full bg-transparent text-[10px] text-[var(--text-primary)] outline-none"
        >
          <option value="bezier">Curved</option>
          <option value="smoothstep">Rounded step</option>
          <option value="step">Sharp step</option>
          <option value="straight">Straight</option>
        </select>
      </label>

      <button
        onClick={handleFitView}
        className={controlClass}
        aria-label="Fit view"
      >
        <Maximize className="w-4 h-4" />
      </button>

      <button
        onClick={toggleMinimap}
        className={`${controlClass} ${isMinimapOpen ? 'bg-[var(--accent-primary-default)] text-[var(--text-on-accent)]' : ''}`}
        title="Toggle Minimap"
        aria-label="Toggle Minimap"
      >
        <Map className="w-4 h-4" />
      </button>

      <button
        onClick={toggleAnimations}
        className={`${controlClass} ${animationsEnabled ? 'text-accent shadow-[var(--elevation-1)] ring-1 ring-accent/20' : ''}`}
        title="Toggle Animations"
        aria-label="Toggle Animations"
      >
        <Zap className={`w-4 h-4 ${animationsEnabled ? 'fill-accent' : ''}`} />
      </button>
    </div>
  );
};

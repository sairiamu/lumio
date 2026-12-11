import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Presentation, X } from 'lucide-react';
import { useReactFlow } from '@xyflow/react';
import { useCanvasStore } from '../../store/canvasStore';
import { PresentationBackgroundPreset } from '../../types';

const button = 'flex items-center gap-2 rounded-[var(--borderRadius-md)] border border-[var(--border-control)] bg-[var(--surface-panel)] px-3 py-2 text-sm text-[var(--text-primary)] shadow-[var(--elevation-2)] hover:border-[var(--accent-primary-default)] disabled:cursor-not-allowed disabled:opacity-40';
const backgroundColor = (preset: PresentationBackgroundPreset, customColor?: string) => ({
  white: 'var(--presentation-background-white)',
  'light-grey': 'var(--presentation-background-grey)',
  dark: 'var(--presentation-background-dark)',
  'brand-blue': 'var(--presentation-background-blue)',
  custom: customColor || 'var(--presentation-background-white)',
}[preset]);

function nodeTextColor(preset: PresentationBackgroundPreset, customColor?: string) {
  if (preset === 'white' || preset === 'light-grey') return 'var(--text-ink)';
  if (preset !== 'custom' || !customColor) return 'var(--text-on-accent)';
  const rgb = customColor.match(/[\da-f]{2}/gi)?.slice(0, 3).map((part) => parseInt(part, 16) / 255) ?? [1, 1, 1];
  const luminance = rgb.map((value) => value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * luminance[0] + 0.7152 * luminance[1] + 0.0722 * luminance[2] > 0.179 ? 'var(--text-ink)' : 'var(--text-on-accent)';
}

export const FlowPresentation: React.FC = () => {
  const { fitView, getViewport, setViewport } = useReactFlow();
  const { presentationLayout, isPresenting, presentationIndex = 0, selectedNodeIds, selectedEdgeIds } = useCanvasStore();
  const order = presentationLayout?.nodeOrder ?? [];
  const background = presentationLayout?.background ?? { preset: 'white' as const };
  const restore = useRef<{ viewport: { x: number; y: number; zoom: number }; selectedNodeIds: string[]; selectedEdgeIds: string[] } | null>(null);
  const [controlsOpacity, setControlsOpacity] = useState(1);
  const [idle, setIdle] = useState(false);

  const setBackground = (preset: PresentationBackgroundPreset) => useCanvasStore.getState().setPresentationBackground({ ...background, preset });
  const start = useCallback(() => {
    if (!order.length) return;
    restore.current = { viewport: getViewport(), selectedNodeIds: [...selectedNodeIds], selectedEdgeIds: [...selectedEdgeIds] };
    useCanvasStore.setState({ isPresenting: true, presentationIndex: 0, selectedNodeIds: [], selectedEdgeIds: [], nodes: useCanvasStore.getState().nodes.map((node) => ({ ...node, selected: false })), edges: useCanvasStore.getState().edges.map((edge) => ({ ...edge, selected: false })) });
  }, [order.length, getViewport, selectedNodeIds, selectedEdgeIds]);

  const exit = useCallback(() => {
    useCanvasStore.setState({ isPresenting: false, presentationIndex: 0 });
    const saved = restore.current; restore.current = null;
    if (saved) {
      useCanvasStore.setState({ selectedNodeIds: saved.selectedNodeIds, selectedEdgeIds: saved.selectedEdgeIds, nodes: useCanvasStore.getState().nodes.map((node) => ({ ...node, selected: saved.selectedNodeIds.includes(node.id) })), edges: useCanvasStore.getState().edges.map((edge) => ({ ...edge, selected: saved.selectedEdgeIds.includes(edge.id) })) });
      void setViewport(saved.viewport, { duration: 0 });
    }
  }, [setViewport]);

  const advance = useCallback((delta = 1) => {
    const state = useCanvasStore.getState();
    if (!state.isPresenting) return;
    useCanvasStore.setState({ presentationIndex: Math.max(0, Math.min((state.presentationIndex ?? 0) + delta, (state.presentationLayout?.nodeOrder.length ?? 1) - 1)) });
  }, []);

  useEffect(() => {
    if (!isPresenting) return;
    const visible = order.slice(0, presentationIndex + 1);
    if (visible.length) void fitView({ nodes: visible.map((id) => ({ id })), duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450, padding: 0.18, maxZoom: 1 });
  }, [isPresenting, presentationIndex, order, fitView]);

  useEffect(() => {
    if (!isPresenting) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement || event.target instanceof HTMLButtonElement)) return;
      if (event.key === 'Escape') { event.preventDefault(); exit(); }
      else if (event.key === 'ArrowRight' || event.key === ' ') { event.preventDefault(); advance(1); }
      else if (event.key === 'ArrowLeft') { event.preventDefault(); advance(-1); }
    };
    window.addEventListener('keydown', handleKey); return () => window.removeEventListener('keydown', handleKey);
  }, [isPresenting, exit, advance]);

  useEffect(() => {
    if (!isPresenting) return;
    let timer = 0;
    const activity = () => { setIdle(false); setControlsOpacity(1); window.clearTimeout(timer); timer = window.setTimeout(() => { setIdle(true); setControlsOpacity(0.15); }, 2500); };
    window.addEventListener('pointermove', activity); activity();
    return () => { window.removeEventListener('pointermove', activity); window.clearTimeout(timer); };
  }, [isPresenting]);

  return <>
    {!isPresenting && <button className={`${button} absolute right-4 top-4 z-40`} disabled={!order.length} title={!order.length ? 'Add nodes to the presentation from the right-click menu' : 'Present'} onClick={start}><Presentation size={16}/>Present</button>}
    {isPresenting && <div className="fixed inset-0 z-[10000] pointer-events-none flow-presentation-controls" style={{ opacity: 1 }}>
      <div className="absolute right-5 top-5 flex items-center gap-2 pointer-events-auto" style={{ opacity: controlsOpacity, transition: 'opacity 300ms ease' }} onPointerEnter={() => { if (idle) setControlsOpacity(1); }}>
        <span className="rounded-[var(--borderRadius-md)] bg-[var(--surface-panel)] px-3 py-2 text-sm text-[var(--text-primary)] shadow-[var(--elevation-2)]">{Math.min(presentationIndex + 1, order.length)} / {order.length}</span>
        <select aria-label="Presentation background" className={button} value={background.preset} onChange={(event) => setBackground(event.target.value as PresentationBackgroundPreset)}>
          <option value="white">White</option><option value="light-grey">Light grey</option><option value="dark">Dark</option><option value="brand-blue">Brand blue</option><option value="custom">Custom colour</option>
        </select>
        {background.preset === 'custom' && <input aria-label="Custom background colour" className="h-10 w-12 cursor-pointer rounded border border-[var(--border-control)] bg-[var(--surface-panel)] p-1" type="color" value={background.customColor ?? '#FFFFFF'} onChange={(event) => useCanvasStore.getState().setPresentationBackground({ ...background, customColor: event.target.value })}/>}
        <button className={button} onClick={exit} aria-label="Exit presentation"><X size={16}/>Exit</button>
      </div>
      <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2 pointer-events-auto" style={{ opacity: controlsOpacity, transition: 'opacity 300ms ease' }}>
        <button className={button} onClick={() => advance(-1)} disabled={presentationIndex === 0} aria-label="Previous node"><ArrowLeft size={16}/></button>
        <button className={button} onClick={() => advance(1)} disabled={presentationIndex >= order.length - 1} aria-label="Next node"><ArrowRight size={16}/></button>
      </div>
    </div>}
  </>;
};

export { backgroundColor as getPresentationBackground, nodeTextColor as getPresentationNodeText };

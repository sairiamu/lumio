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
    restore.current = { viewport: getViewport(), selectedNodeIds: [...selectedNodeIds], selectedEdgeIds: [...selectedEdgeIds] };
    useCanvasStore.setState({ isPresenting: true, presentationIndex: order.length ? -1 : 0, selectedNodeIds: [], selectedEdgeIds: [], nodes: useCanvasStore.getState().nodes.map((node) => ({ ...node, selected: false })), edges: useCanvasStore.getState().edges.map((edge) => ({ ...edge, selected: false })) });
  }, [getViewport, selectedNodeIds, selectedEdgeIds]);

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
    const maxIndex = Math.max(0, (state.presentationLayout?.nodeOrder.length ?? 0) - 1);
    useCanvasStore.setState({ presentationIndex: state.presentationLayout?.nodeOrder.length ? Math.max(-1, Math.min((state.presentationIndex ?? -1) + delta, maxIndex)) : 0 });
  }, []);

  useEffect(() => {
    if (!isPresenting) return;
    const frame = window.requestAnimationFrame(() => {
      void fitView({ duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 500, padding: 0.12, maxZoom: 1 });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isPresenting, fitView]);

  useEffect(() => {
    if (!isPresenting) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); exit(); }
      else if (event.target instanceof HTMLElement && (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement || event.target instanceof HTMLButtonElement)) return;
      else if (event.key === 'ArrowRight' || event.key === ' ') { event.preventDefault(); advance(1); }
      else if (event.key === 'ArrowLeft') { event.preventDefault(); advance(-1); }
    };
    window.addEventListener('keydown', handleKey); return () => window.removeEventListener('keydown', handleKey);
  }, [isPresenting, exit, advance]);

  useEffect(() => {
    if (!isPresenting) return;
    let timer = 0;
    const activity = () => { setIdle(false); setControlsOpacity(1); window.clearTimeout(timer); timer = window.setTimeout(() => { setIdle(true); setControlsOpacity(0.12); }, 2200); };
    window.addEventListener('pointermove', activity); activity();
    return () => { window.removeEventListener('pointermove', activity); window.clearTimeout(timer); };
  }, [isPresenting]);

  const revealControls = () => { setIdle(false); setControlsOpacity(1); };

  return <>
    {!isPresenting && <button className={`${button} absolute right-4 top-4 z-40`} title="Present the full design" onClick={start}><Presentation size={16}/>Present</button>}
    {isPresenting && <div className="fixed inset-0 z-[10000] pointer-events-none flow-presentation-controls" style={{ opacity: 1 }}>
      <div className="absolute bottom-5 left-1/2 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-[var(--borderRadius-lg)] border border-[var(--border-control)] bg-[var(--surface-panel)] p-2 shadow-[var(--elevation-3)] pointer-events-auto" style={{ opacity: controlsOpacity, transition: 'opacity 300ms ease' }} onFocusCapture={revealControls} onPointerEnter={() => { if (idle) revealControls(); }}>
        {order.length > 0 && <>
          <button className={button} onClick={() => advance(-1)} disabled={presentationIndex <= -1} aria-label="Previous step"><ArrowLeft size={16}/></button>
          <span className="min-w-12 text-center text-sm font-semibold tabular-nums text-[var(--text-primary)]" aria-live="polite">{Math.max(0, Math.min(presentationIndex + 1, order.length))} / {order.length}</span>
          <button className={button} onClick={() => advance(1)} disabled={presentationIndex >= order.length - 1} aria-label="Next step"><ArrowRight size={16}/></button>
          <label className="flex items-center gap-2 px-1 text-xs text-[var(--text-primary)]" title="Background design visibility">
            <span className="whitespace-nowrap">Design visibility</span>
            <input aria-label="Background design visibility" className="w-24 accent-[var(--accent-primary-default)]" type="range" min="0" max="100" value={presentationLayout?.backgroundDesignVisibility ?? 20} onChange={(event) => useCanvasStore.getState().setPresentationVisibility(Number(event.target.value))}/>
            <span className="w-8 text-right tabular-nums">{presentationLayout?.backgroundDesignVisibility ?? 20}%</span>
          </label>
        </>}
        <div role="group" aria-label="Presentation background" className="flex items-center gap-1 border-l border-[var(--border-control)] pl-2">
          {(['white', 'light-grey', 'dark', 'brand-blue'] as const).map((preset) => <button key={preset} type="button" aria-label={`${preset} background`} aria-pressed={background.preset === preset} title={`${preset} background`} className="h-7 w-7 rounded-full border border-[var(--border-control)] aria-pressed:ring-2 aria-pressed:ring-[var(--accent-primary-default)] aria-pressed:ring-offset-1" style={{ backgroundColor: backgroundColor(preset) }} onClick={() => setBackground(preset)}/>) }
          <label className="flex h-8 cursor-pointer items-center gap-1 rounded-[var(--borderRadius-sm)] px-2 text-xs text-[var(--text-primary)] hover:bg-[var(--surface-raised)]" title="Custom background colour">
            <input aria-label="Custom background colour" className="h-6 w-6 cursor-pointer rounded-full border border-[var(--border-control)] bg-transparent p-0" type="color" value={background.customColor ?? '#FFFFFF'} onChange={(event) => useCanvasStore.getState().setPresentationBackground({ ...background, preset: 'custom', customColor: event.target.value })}/>
            Custom
          </label>
        </div>
        <button className={button} onClick={exit} aria-label="Exit presentation"><X size={16}/><span>Exit</span></button>
      </div>
    </div>}
  </>;
};

export { backgroundColor as getPresentationBackground, nodeTextColor as getPresentationNodeText };

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, SkipBack, SkipForward, X, Plus, Trash2, ArrowUp, ArrowDown, WandSparkles, Presentation } from 'lucide-react';
import { useReactFlow } from '@xyflow/react';
import { useCanvasStore } from '../../store/canvasStore';
import { PresentationStep } from '../../types';
import { liveStepReferences, suggestPresentationOrder } from '../../domains/project';

const button = 'inline-flex items-center justify-center rounded-[var(--borderRadius-md)] border border-[var(--border-control)] bg-[var(--surface-raised)] px-2.5 py-2 text-[var(--text-primary)] hover:border-[var(--accent-primary-default)] disabled:opacity-40';
const newId = () => `flow_${globalThis.crypto?.randomUUID?.() ?? `${Date.now()}_${Math.random().toString(36).slice(2)}`}`;

export const FlowPlayback: React.FC = () => {
  const { nodes, edges, selectedNodeIds, selectedEdgeIds, presentation = { schemaVersion: '1.0' as const, steps: [] }, setPresentation } = useCanvasStore();
  const playbackDescription = useCanvasStore((state) => state.playbackDescription ?? '');
  const [editing, setEditing] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [index, setIndex] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [loop, setLoop] = useState(false);
  const [clickedDescription, setClickedDescription] = useState('');
  const { fitView, getViewport, setViewport } = useReactFlow();
  const restore = useRef<{ viewport: { x: number; y: number; zoom: number }; nodeIds: string[]; edgeIds: string[] } | null>(null);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const liveSteps = useMemo(() => presentation.steps.map((step) => liveStepReferences(
    step, new Set(nodes.map((node) => node.id)), new Set(edges.map((edge) => edge.id)),
  )), [presentation.steps, nodes, edges]);
  const current = liveSteps[index];

  const update = (next: PresentationStep[]) => setPresentation({ schemaVersion: '1.0', steps: next });
  const addStep = () => {
    const nodeIds = [...selectedNodeIds]; const edgeIds = [...selectedEdgeIds];
    if (!nodeIds.length && !edgeIds.length) return;
    update([...presentation.steps, { id: newId(), nodeIds, edgeIds, title: `Step ${presentation.steps.length + 1}`, durationSeconds: 5 }]);
  };
  const move = (at: number, delta: number) => {
    const next = [...presentation.steps]; const target = at + delta;
    if (target < 0 || target >= next.length) return;
    [next[at], next[target]] = [next[target], next[at]]; update(next);
  };
  const updateStep = (at: number, patch: Partial<PresentationStep>) => update(presentation.steps.map((step, i) => i === at ? { ...step, ...patch } : step));

  const start = useCallback(async (at = 0) => {
    if (!liveSteps.length) return;
    restore.current = { viewport: getViewport(), nodeIds: useCanvasStore.getState().selectedNodeIds, edgeIds: useCanvasStore.getState().selectedEdgeIds };
    setIndex(Math.max(0, Math.min(at, liveSteps.length - 1))); setEditing(false); setPlaying(true); setClickedDescription('');
    useCanvasStore.setState({ playbackStep: liveSteps[Math.max(0, Math.min(at, liveSteps.length - 1))], playbackDescription: '' });
    const initial = liveSteps[Math.max(0, Math.min(at, liveSteps.length - 1))];
    if (initial.nodeIds.length) void fitView({ nodes: initial.nodeIds.map((id) => ({ id })), duration: reducedMotion ? 0 : 500, padding: 0.35, maxZoom: 1.2 });
    try { await document.documentElement.requestFullscreen?.(); } catch { /* Browser may deny fullscreen; the presentation overlay still works. */ }
  }, [getViewport, fitView, liveSteps, reducedMotion]);

  const exit = useCallback(() => {
    setPlaying(false); useCanvasStore.setState({ playbackStep: null });
    if (restore.current) {
      const snapshot = restore.current; restore.current = null;
      useCanvasStore.setState({ selectedNodeIds: snapshot.nodeIds, selectedEdgeIds: snapshot.edgeIds, nodes: useCanvasStore.getState().nodes.map((node) => ({ ...node, selected: snapshot.nodeIds.includes(node.id) })), edges: useCanvasStore.getState().edges.map((edge) => ({ ...edge, selected: snapshot.edgeIds.includes(edge.id) })) });
      void setViewport(snapshot.viewport, { duration: reducedMotion ? 0 : 300 });
    }
    if (document.fullscreenElement) void document.exitFullscreen?.();
  }, [setViewport, reducedMotion]);

  const go = useCallback((target: number) => {
    if (!liveSteps.length) { exit(); return; }
    let next = target;
    if (target >= liveSteps.length) next = loop ? 0 : liveSteps.length - 1;
    if (target < 0) next = 0;
    setIndex(next); setClickedDescription('');
    const step = liveSteps[next]; useCanvasStore.setState({ playbackStep: step, playbackDescription: '' });
    if (step.nodeIds.length && !reducedMotion) void fitView({ nodes: step.nodeIds.map((id) => ({ id })), duration: 500, padding: 0.35, maxZoom: 1.2 });
    else if (step.nodeIds.length) void fitView({ nodes: step.nodeIds.map((id) => ({ id })), duration: 0, padding: 0.35, maxZoom: 1.2 });
  }, [liveSteps, loop, fitView, reducedMotion, exit]);

  useEffect(() => { if (!playing || !current) return; const timer = window.setTimeout(() => { if (index < liveSteps.length - 1 || loop) go(index + 1); else setPlaying(false); }, current.durationSeconds * 1000 / speed); return () => window.clearTimeout(timer); }, [playing, current, index, speed, loop, go, liveSteps.length]);
  useEffect(() => {
    if (!playing) return;
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); exit(); }
      else if (event.key === ' ') { event.preventDefault(); setPlaying((value) => !value); }
      else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') { event.preventDefault(); go(index + 1); }
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') { event.preventDefault(); go(index - 1); }
    };
    window.addEventListener('keydown', keydown); return () => window.removeEventListener('keydown', keydown);
  }, [playing, index, go, exit]);

  return <>
    <button className={`${button} absolute right-4 top-4 z-40 gap-2 shadow-[var(--elevation-2)]`} onClick={() => setEditing((value) => !value)}><Presentation size={16} /> Flow playback</button>
    {editing && <aside className="absolute right-4 top-16 z-50 flex max-h-[min(75vh,720px)] w-[min(380px,calc(100vw-2rem))] flex-col gap-3 overflow-hidden rounded-[var(--borderRadius-lg)] border border-[var(--border-control)] bg-[var(--surface-panel)] p-4 text-[var(--text-primary)] shadow-[var(--elevation-4)]">
      <header className="flex items-center justify-between"><div><h2 className="m-0 text-base font-semibold">Flow playback</h2><p className="m-0 text-xs text-[var(--text-muted)]">Build a guided walkthrough of your system.</p></div><button className={button} onClick={() => setEditing(false)} aria-label="Close timeline">×</button></header>
      <div className="flex gap-2"><button className={`${button} flex-1 gap-1`} onClick={addStep} disabled={!selectedNodeIds.length && !selectedEdgeIds.length}><Plus size={14}/> Add selection</button><button className={`${button} gap-1`} onClick={() => update(suggestPresentationOrder(presentation.steps, edges))} disabled={!presentation.steps.length}><WandSparkles size={14}/> Suggest order</button></div>
      <div className="flex-1 space-y-2 overflow-y-auto">{presentation.steps.map((step, i) => <section key={step.id} className="space-y-2 rounded-[var(--borderRadius-md)] border border-[var(--border-subtle)] bg-[var(--surface-inset)] p-3">
        <div className="flex items-center gap-1"><input className="min-w-0 flex-1 rounded border border-[var(--border-control)] bg-[var(--surface-raised)] px-2 py-1 text-sm" value={step.title} onChange={(event) => updateStep(i, { title: event.target.value })} aria-label="Step title"/><button className={button} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move step up"><ArrowUp size={14}/></button><button className={button} onClick={() => move(i, 1)} disabled={i === presentation.steps.length - 1} aria-label="Move step down"><ArrowDown size={14}/></button><button className={button} onClick={() => update(presentation.steps.filter((_, at) => at !== i))} aria-label="Delete step"><Trash2 size={14}/></button></div>
        <textarea className="w-full resize-y rounded border border-[var(--border-control)] bg-[var(--surface-raised)] p-2 text-xs" placeholder="Optional presenter note" value={step.note ?? ''} onChange={(event) => updateStep(i, { note: event.target.value })}/>
        <label className="flex items-center gap-2 text-xs text-[var(--text-muted)]">Duration <input className="w-20 rounded border border-[var(--border-control)] bg-[var(--surface-raised)] px-2 py-1 text-[var(--text-primary)]" type="number" min="1" max="600" value={step.durationSeconds} onChange={(event) => updateStep(i, { durationSeconds: Math.max(1, Number(event.target.value) || 1) })}/> sec · {step.nodeIds.filter((id) => nodes.some((node) => node.id === id)).length} nodes · {step.edgeIds.filter((id) => edges.some((edge) => edge.id === id)).length} connections</label>
      </section>)}{!presentation.steps.length && <p className="py-8 text-center text-sm text-[var(--text-muted)]">Select diagram elements, then add your first step.</p>}</div>
      <button className={`${button} justify-center gap-2 bg-[var(--accent-primary-default)] text-[var(--text-on-accent)]`} onClick={() => void start()} disabled={!liveSteps.length}><Play size={16}/> Start flow playback</button>
    </aside>}
    {playing && current && <div className="fixed inset-0 z-[10000] pointer-events-none">
      <div className="absolute left-1/2 top-5 flex -translate-x-1/2 items-center gap-2 rounded-[var(--borderRadius-lg)] border border-[var(--border-control)] bg-[var(--surface-panel)] p-2 text-[var(--text-primary)] shadow-[var(--elevation-4)] pointer-events-auto">
        <button className={button} onClick={() => go(0)} aria-label="Restart"><SkipBack size={16}/></button><button className={button} onClick={() => go(index - 1)} aria-label="Previous"><SkipForward className="rotate-180" size={16}/></button><button className={button} onClick={() => setPlaying((value) => !value)} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <Pause size={16}/> : <Play size={16}/>}</button><button className={button} onClick={() => go(index + 1)} aria-label="Next"><SkipForward size={16}/></button><span className="px-2 text-sm">{index + 1} / {liveSteps.length}</span><select aria-label="Playback speed" className="rounded border border-[var(--border-control)] bg-[var(--surface-raised)] p-1 text-sm" value={speed} onChange={(event) => setSpeed(Number(event.target.value))}><option value="0.5">0.5×</option><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select><label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={loop} onChange={(event) => setLoop(event.target.checked)}/>Loop</label><button className={button} onClick={exit} aria-label="Exit playback"><X size={16}/></button>
      </div>
      <div className="absolute bottom-5 left-1/2 flex max-w-[min(760px,90vw)] -translate-x-1/2 items-center gap-2 overflow-x-auto rounded-[var(--borderRadius-lg)] border border-[var(--border-control)] bg-[var(--surface-panel)] p-2 pointer-events-auto">{liveSteps.map((step, i) => <button key={step.id} className={`${button} min-w-28 flex-col gap-1 ${i === index ? 'border-[var(--accent-primary-default)] bg-[var(--accent-primary-subtle)]' : ''}`} onClick={() => go(i)}><span className="text-xs">{step.title}</span><span className="text-[10px] text-[var(--text-muted)]">{i + 1}</span></button>)}</div>
      {(current.note || clickedDescription || playbackDescription) && <div className="absolute bottom-24 left-1/2 max-w-[min(680px,86vw)] -translate-x-1/2 rounded-[var(--borderRadius-lg)] border border-[var(--border-control)] bg-[var(--surface-panel)] p-4 text-sm text-[var(--text-primary)] pointer-events-auto">{playbackDescription || clickedDescription || current.note}</div>}
    </div>}
  </>;
};

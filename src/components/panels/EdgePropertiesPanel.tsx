import React from 'react';
import { useCanvasStore } from '../../store/canvasStore';
import { ColourPicker } from './ColourPicker';
import { RelationshipSelector } from './RelationshipSelector';
import { Plate } from '../../design/primitives';
import { EdgeData, EdgePathType } from '../../types';
import { EdgePathTypePicker } from '../canvas/EdgePathTypePicker';
import {
  Minus,
  GripHorizontal,
  MoreHorizontal,
  ArrowRight,
  Circle as CircleIcon,
  Square,
  Ban,
  Waves,
  HeartPulse,
  Repeat,
  Radio
} from 'lucide-react';

export const EdgePropertiesPanel: React.FC = () => {
  const { edges, nodes, selectedEdgeIds, defaultPathType, updateEdgesData } = useCanvasStore();
  const selectedEdges = edges.filter((edge) => selectedEdgeIds.includes(edge.id));
  const selectedEdge = selectedEdges[0];

  if (!selectedEdge) return null;

  const strokeWidth = selectedEdge.data?.strokeWidth ?? 2;
  const strokeStyle = selectedEdge.data?.strokeStyle ?? 'solid';
  const lineStart = selectedEdge.data?.lineStart ?? 'none';
  const lineEnd = selectedEdge.data?.lineEnd ?? 'none';
  const effectivePathType = (type: EdgeData['pathType'] | undefined) => !type || type === 'default' ? defaultPathType : type;
  const pathType = effectivePathType(selectedEdge.data?.pathType);
  const hasMixedPathTypes = selectedEdges.some((edge) => effectivePathType(edge.data?.pathType) !== pathType);
  const animationType = selectedEdge.data?.animationType ?? 'none';
  const animationSpeed = selectedEdge.data?.animationSpeed ?? 'normal';
  const animationColor = selectedEdge.data?.animationColor;

  const updateSelected = (data: Partial<EdgeData>) => updateEdgesData(selectedEdges.map((edge) => edge.id), data);
  const visualProperties: (keyof EdgeData)[] = ['pathType', 'strokeColor', 'strokeWidth', 'strokeStyle', 'lineStart', 'lineEnd', 'animated', 'animationType', 'animationSpeed', 'animationColor'];
  const getGroupId = (edge: typeof selectedEdge) => {
    if (!edge) return undefined;
    const ancestors = (nodeId: string) => {
      const result: string[] = [];
      let node = nodes.find((candidate) => candidate.id === nodeId);
      while (node?.parentId) {
        node = nodes.find((candidate) => candidate.id === node?.parentId);
        if (node?.type === 'group') result.push(node.id);
      }
      return result;
    };
    const targets = new Set(ancestors(edge.target));
    return ancestors(edge.source).find((groupId) => targets.has(groupId));
  };
  const applyToAll = (scope: 'all' | 'group') => {
    const groupId = scope === 'group' ? getGroupId(selectedEdge) : undefined;
    if (scope === 'group' && !groupId) {
      window.alert('Select a line inside a group to apply its style to that group.');
      return;
    }
    const insideIds = groupId ? new Set(nodes.filter((node) => {
      let parentId = node.parentId;
      while (parentId) {
        if (parentId === groupId) return true;
        parentId = nodes.find((candidate) => candidate.id === parentId)?.parentId;
      }
      return false;
    }).map((node) => node.id)) : undefined;
    const targets = edges.filter((edge) => !insideIds || (insideIds.has(edge.source) && insideIds.has(edge.target)));
    const properties = Object.fromEntries(visualProperties.map((key) => [key, key === 'pathType' ? effectivePathType(selectedEdge.data?.pathType) : selectedEdge.data?.[key]])) as Partial<EdgeData>;
    const changed = targets.filter((edge) => visualProperties.some((key) => edge.data?.[key] !== properties[key]));
    if (changed.length === 0) {
      window.alert('No lines will change.');
      return;
    }
    if (!window.confirm(`Apply these line properties to ${changed.length} ${changed.length === 1 ? 'line' : 'lines'}?`)) return;
    updateEdgesData(changed.map((edge) => edge.id), properties);
  };

  const animationColors = [
    '#E2E8F0', '#6366F1', '#34D399', '#F87171',
    '#FBBF24', '#EC4899', '#22D3EE', '#000000'
  ];

  return (
    <div className="flex flex-col gap-6 pb-8">
      {selectedEdges.length > 1 && <p className="text-xs text-[var(--text-secondary)]">{selectedEdges.length} lines selected. Line controls apply to the selection.</p>}
      {/* RELATIONSHIP SELECTOR */}
      <RelationshipSelector />

      <div className="h-px w-full bg-[var(--border-default)] my-[-8px]" />

      {/* COLOUR ROW */}
      <ColourPicker mode="edge" />

      <div className="flex flex-col gap-2">
        <button type="button" onClick={() => applyToAll('all')} className="rounded-[var(--borderRadius-sm)] border border-[var(--border-control)] bg-[var(--surface-raised)] px-3 py-2 text-xs text-[var(--text-primary)] hover:bg-[var(--surface-panel)]">Apply to all lines</button>
        <button type="button" onClick={() => applyToAll('group')} className="rounded-[var(--borderRadius-sm)] border border-[var(--border-control)] bg-[var(--surface-raised)] px-3 py-2 text-xs text-[var(--text-primary)] hover:bg-[var(--surface-panel)]">Apply to all lines in this group</button>
      </div>

      {/* ANIMATION SECTION */}
      <div className="flex flex-col gap-4 p-3.5 rounded-[var(--borderRadius-lg)] bg-[var(--surface-inset)] border border-[var(--border-default)]">
        <Plate className="w-full">Animation</Plate>

        {/* TYPE ROW */}
        <div className="grid grid-cols-5 gap-1">
          {[
            { label: 'None', value: 'none', icon: <Ban className="w-3.5 h-3.5" /> },
            { label: 'Flow', value: 'flow', icon: <Waves className="w-3.5 h-3.5" /> },
            { label: 'Pulse', value: 'pulse', icon: <HeartPulse className="w-3.5 h-3.5" /> },
            { label: 'March', value: 'dash-march', icon: <Repeat className="w-3.5 h-3.5" /> },
            { label: 'Signal', value: 'signal', icon: <Radio className="w-3.5 h-3.5" /> },
          ].map((a) => (
            <button
              key={a.value}
              onClick={() => updateSelected({ animationType: a.value as EdgeData['animationType'] })}
              className={`py-2 flex flex-col items-center gap-1 rounded-[var(--borderRadius-sm)] transition-all border ${
                animationType === a.value
                  ? 'bg-[var(--accent-primary-default)] border-[var(--accent-primary-default)] text-white shadow-xs'
                  : 'bg-[var(--surface-panel)] border-[var(--border-default)] text-[var(--text-secondary)] hover:bg-[var(--surface-raised)]'
              }`}
              title={a.label}
            >
              <div className={animationType === a.value ? 'text-white' : 'text-[var(--accent-primary-default)]'}>{a.icon}</div>
              <span className="text-[8px] font-bold uppercase">{a.label}</span>
            </button>
          ))}
        </div>

        {animationType !== 'none' && (
          <>
            {/* SPEED ROW */}
            <div className="flex flex-col gap-2">
              <span className="text-[9px] text-[var(--text-muted)] uppercase font-mono">Speed</span>
              <div className="grid grid-cols-3 gap-2">
                {['slow', 'normal', 'fast'].map((s) => (
                  <button
                    key={s}
                    onClick={() => updateSelected({ animationSpeed: s as EdgeData['animationSpeed'] })}
                    className={`py-1.5 text-[10px] font-bold rounded-[var(--borderRadius-sm)] border transition ${
                      animationSpeed === s
                        ? 'bg-[var(--accent-primary-default)] border-[var(--accent-primary-default)] text-white'
                        : 'bg-[var(--surface-panel)] border-[var(--border-default)] text-[var(--text-primary)]'
                    }`}
                  >
                    {s.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* COLOUR ROW (Flow/Signal only) */}
            {(animationType === 'flow' || animationType === 'signal') && (
              <div className="flex flex-col gap-2">
                <span className="text-[9px] text-[var(--text-muted)] uppercase font-mono">Animation Colour</span>
                <div className="flex flex-wrap gap-1.5">
                  {animationColors.map((color) => (
                    <button
                      key={color}
                      onClick={() => updateSelected({ animationColor: color })}
                      className={`w-5 h-5 rounded-[var(--borderRadius-xs)] border border-[var(--border-default)] transition-transform hover:scale-110 ${
                        animationColor === color ? 'ring-2 ring-[var(--accent-primary-default)] ring-offset-1' : ''
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                  <div className="relative w-5 h-5 rounded-[var(--borderRadius-xs)] border border-[var(--border-default)] overflow-hidden hover:scale-110 transition-all">
                    <input
                      type="color"
                      value={animationColor || '#FFFFFF'}
                      onChange={(e) => updateSelected({ animationColor: e.target.value })}
                      className="absolute -top-1 -left-1 w-[150%] h-[150%] cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* THICKNESS ROW */}
      <div className="flex flex-col gap-3">
        <Plate className="w-full">Thickness</Plate>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Thin', value: 1 },
            { label: 'Normal', value: 2 },
            { label: 'Thick', value: 4 },
          ].map((t) => (
            <button
              key={t.value}
              onClick={() => updateSelected({ strokeWidth: t.value })}
              className={`py-2.5 text-[11px] font-bold rounded-[var(--borderRadius-sm)] transition-all duration-200 border ${
                strokeWidth === t.value
                  ? 'bg-[var(--accent-primary-default)] border-[var(--accent-primary-default)] text-white shadow-xs'
                  : 'bg-[var(--surface-raised)] border-[var(--border-default)] text-[var(--text-primary)] hover:bg-[var(--surface-panel)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* STYLE ROW */}
      <div className="flex flex-col gap-3">
        <Plate className="w-full">Line Style</Plate>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Solid', value: 'solid', icon: <Minus className="w-4 h-4" /> },
            { label: 'Dashed', value: 'dashed', icon: <GripHorizontal className="w-4 h-4" /> },
            { label: 'Dotted', value: 'dotted', icon: <MoreHorizontal className="w-4 h-4" /> },
          ].map((s) => (
            <button
              key={s.value}
              onClick={() => updateSelected({ strokeStyle: s.value as EdgeData['strokeStyle'] })}
              className={`py-3 flex flex-col items-center gap-2 rounded-[var(--borderRadius-sm)] transition-all duration-200 border ${
                strokeStyle === s.value
                  ? 'bg-[var(--accent-primary-default)] border-[var(--accent-primary-default)] text-white shadow-xs'
                  : 'bg-[var(--surface-raised)] border-[var(--border-default)] text-[var(--text-primary)] hover:bg-[var(--surface-panel)]'
              }`}
            >
              <div className={strokeStyle === s.value ? 'text-white' : 'text-[var(--accent-primary-default)]'}>
                {s.icon}
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider">{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* PATH TYPE ROW */}
      <div className="flex flex-col gap-3">
        <Plate className="w-full">Path Type</Plate>
        {selectedEdges.length > 1 && hasMixedPathTypes && <span className="text-[10px] text-[var(--text-muted)]">Mixed line types</span>}
        <EdgePathTypePicker value={pathType as EdgePathType} onChange={(value) => updateSelected({ pathType: value })} />
      </div>

      {/* JOINTERS / MARKERS */}
      <div className="flex flex-col gap-3">
        <Plate className="w-full">Jointers (Start / End)</Plate>
        <div className="flex gap-4">
          <div className="flex-1 flex flex-col gap-2">
            <span className="text-[9px] text-[var(--text-muted)] uppercase text-center font-mono">Start</span>
            <div className="grid grid-cols-3 gap-1">
              {[
                { value: 'none', icon: <Square className="w-3 h-3 opacity-20" /> },
                { value: 'arrow', icon: <ArrowRight className="w-3.5 h-3.5 rotate-180" /> },
                { value: 'circle', icon: <CircleIcon className="w-3 h-3 fill-current" /> },
              ].map((m) => (
                <button
                  key={m.value}
                  onClick={() => updateSelected({ lineStart: m.value as EdgeData['lineStart'] })}
                  className={`py-2 flex justify-center rounded-[var(--borderRadius-xs)] border transition ${
                    lineStart === m.value ? 'bg-[var(--accent-primary-default)] border-[var(--accent-primary-default)] text-white' : 'bg-[var(--surface-raised)] border-[var(--border-default)] text-[var(--accent-primary-default)]'
                  }`}
                >
                  {m.icon}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 flex flex-col gap-2">
            <span className="text-[9px] text-[var(--text-muted)] uppercase text-center font-mono">End</span>
            <div className="grid grid-cols-3 gap-1">
              {[
                { value: 'none', icon: <Square className="w-3 h-3 opacity-20" /> },
                { value: 'arrow', icon: <ArrowRight className="w-3.5 h-3.5" /> },
                { value: 'circle', icon: <CircleIcon className="w-3 h-3 fill-current" /> },
              ].map((m) => (
                <button
                  key={m.value}
                  onClick={() => updateSelected({ lineEnd: m.value as EdgeData['lineEnd'] })}
                  className={`py-2 flex justify-center rounded-[var(--borderRadius-xs)] border transition ${
                    lineEnd === m.value ? 'bg-[var(--accent-primary-default)] border-[var(--accent-primary-default)] text-white' : 'bg-[var(--surface-raised)] border-[var(--border-default)] text-[var(--accent-primary-default)]'
                  }`}
                >
                  {m.icon}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

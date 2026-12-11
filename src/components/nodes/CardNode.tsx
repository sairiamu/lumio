import React, { memo, useEffect, useState } from 'react';
import { Handle, NodeProps, NodeResizer, Position } from '@xyflow/react';
import { CatalogIcon } from '../icons/CatalogIcon';
import { useCanvasStore } from '../../store/canvasStore';
import { NodeData } from '../../types';
import { resolveNodeAppearance, resolveTextColor } from '../../design/resolvers/nodeResolver';
import { useTrackedRelations } from '../../hooks/useTrackedRelations';

export const CardNode: React.FC<NodeProps> = memo((props) => {
  const { id, data, selected } = props;
  const typedData = data as NodeData;
  const { updateNodeData, expandedNodeId, setExpandedNodeId, searchQuery, searchResults, isPresenting } = useCanvasStore();
  const { trackedNodeIds, trackedNodeId } = useTrackedRelations();
  const [editing, setEditing] = useState<'title' | 'body' | null>(null);
  const [draft, setDraft] = useState('');
  const isExpanded = typedData.viewMode === 'expanded' || expandedNodeId === id;
  useEffect(() => {
    if (!isExpanded) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setExpandedNodeId(null);
        updateNodeData(id, { viewMode: 'compact', width: 280, height: 160 });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [id, isExpanded, setExpandedNodeId, updateNodeData]);
  const isTracked = trackedNodeIds.includes(id);
  const isOrigin = trackedNodeId === id;
  const isSearchActive = searchQuery.length > 0;
  const isMatch = searchResults.includes(id);
  const appearance = resolveNodeAppearance(typedData, 'card');

  const beginEdit = (field: 'title' | 'body') => {
    if (isPresenting) return;
    setDraft(field === 'title' ? typedData.title : typedData.description || '');
    setEditing(field);
  };
  const commitEdit = () => {
    if (!editing) return;
    updateNodeData(id, editing === 'title' ? { title: draft } : { description: draft });
    setEditing(null);
  };

  const outline = selected || (isTracked && isOrigin) ? '2px solid var(--accent-primary-default)' : isTracked ? '2px solid var(--status-info)' : undefined;
  return <div className="clay-shape relative flex h-full w-full flex-col overflow-hidden rounded-[var(--borderRadius-lg)]" style={{ backgroundColor: appearance.fill, border: `${typedData.strokeWidth || 1}px solid ${appearance.stroke}`, opacity: (isSearchActive && !isMatch ? 0.25 : (typeof typedData.opacity === 'number' ? typedData.opacity : 1)) * (isPresenting ? Number(typedData.presentationOpacity ?? 1) : 1), transition: 'opacity 350ms ease', outline, boxShadow: 'var(--elevation-2)' }}>
    <Handle type="target" position={Position.Top} className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)] border-2 border-[var(--surface-raised)]" />
    <Handle type="target" position={Position.Left} className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)] border-2 border-[var(--surface-raised)]" />
    <header className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] p-3" style={{ backgroundColor: typedData.cardHeaderColor || 'var(--accent-primary-default)', color: resolveTextColor(typedData.cardHeaderColor || 'var(--accent-primary-default)') }}>
      <div className="flex min-w-0 items-center gap-2">
        {typedData.cardIcon && <CatalogIcon icon={typedData.cardIcon} size={16} />}
        {editing === 'title' ? <input autoFocus value={draft} onChange={event => setDraft(event.target.value)} onBlur={commitEdit} onKeyDown={event => { if (event.key === 'Enter') commitEdit(); if (event.key === 'Escape') setEditing(null); }} className="min-w-0 bg-transparent font-bold outline-none" aria-label="Card title" /> : <span onDoubleClick={() => beginEdit('title')} title="Double-click to edit title" className="min-w-0 cursor-text truncate font-sora text-xs font-bold">{typedData.title || 'Card'}</span>}
      </div>
      <button onClick={() => { const mode = isExpanded ? 'compact' : 'expanded'; setExpandedNodeId(mode === 'expanded' ? id : null); updateNodeData(id, { viewMode: mode, width: mode === 'expanded' ? 420 : 280, height: mode === 'expanded' ? 320 : 160 }); }} className="shrink-0 rounded-[var(--borderRadius-sm)] bg-[var(--surface-raised)] px-2 py-1 text-[var(--text-primary)]">{isExpanded ? 'Collapse' : 'Expand'}</button>
    </header>
    <section className="flex flex-1 flex-col gap-2 p-4" style={{ color: appearance.labelColor }}>
      {editing === 'body' ? <textarea autoFocus value={draft} onChange={event => setDraft(event.target.value)} onBlur={commitEdit} onKeyDown={event => { if (event.key === 'Escape') setEditing(null); }} className="min-h-20 w-full resize-y bg-transparent text-xs leading-relaxed outline-none" aria-label="Card body" /> : <p onDoubleClick={() => beginEdit('body')} title="Double-click to edit body" className="m-0 cursor-text whitespace-pre-wrap font-inter text-xs leading-relaxed">{typedData.description || 'Double-click to add text.'}</p>}
      {isExpanded && typedData.content && <div className="mt-2 whitespace-pre-wrap rounded-[var(--borderRadius-sm)] bg-[var(--surface-inset)] p-3 font-mono text-[11px]">{typedData.content}</div>}
    </section>
    <Handle type="source" position={Position.Bottom} className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)] border-2 border-[var(--surface-raised)]" />
    <Handle type="source" position={Position.Right} className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)] border-2 border-[var(--surface-raised)]" />
    <NodeResizer isVisible={!!selected} minWidth={160} minHeight={100} onResizeStart={() => useCanvasStore.getState().pushHistory()} handleStyle={{ backgroundColor: 'var(--accent-primary-default)' }} lineStyle={{ borderColor: 'var(--accent-primary-default)' }} />
  </div>;
});

CardNode.displayName = 'CardNode';

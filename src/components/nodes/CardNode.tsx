import React, { useState, useEffect, memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { useCanvasStore } from '../../store/canvasStore';
import { useTrackedRelations } from '../../hooks/useTrackedRelations';
import { NodeData } from '../../types';
import * as Lucide from 'lucide-react';

export const CardNode: React.FC<NodeProps> = memo((props) => {
  const { id, data, selected } = props;
  const typedData = data as NodeData;

  const {
    updateNodeData,
    expandedNodeId,
    setExpandedNodeId,
    searchQuery,
    searchResults,
  } = useCanvasStore();

  const { glowNodeIds, trackedNodeId } = useTrackedRelations();

  const [isEditing, setIsEditing] = useState(false);
  const [localData, setLocalData] = useState<NodeData>(typedData);

  const isExpanded = typedData.viewMode === 'expanded' || expandedNodeId === id;

  useEffect(() => {
    if (!isExpanded) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExpandedNodeId(null);
        updateNodeData(id, { viewMode: 'compact' });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isExpanded, id, setExpandedNodeId, updateNodeData]);

  useEffect(() => {
    if (!isEditing) {
      setLocalData(typedData);
    }
  }, [typedData, isEditing]);

  const isTracked = glowNodeIds.includes(id);
  const isOrigin = trackedNodeId === id;
  const isSearchActive = searchQuery.length > 0;
  const isMatch = isSearchActive && searchResults.includes(id);

  let opacity = 1;
  if (isSearchActive && !isMatch) {
    opacity = 0.25;
  }

  const boxShadow = selected
    ? '0 0 0 3px var(--accent-primary-default), 0 0 24px 6px var(--accent-primary-subtle)'
    : isTracked
      ? isOrigin
        ? '0 0 0 3px var(--accent-primary-default), 0 0 24px 6px var(--accent-primary-subtle)'
        : '0 0 0 2px var(--status-success), 0 0 16px 4px rgba(16,185,129,0.3)'
      : 'var(--elevation-3)';

  const IconComponent = typedData.cardIcon && (Lucide as any)[typedData.cardIcon]
    ? (Lucide as any)[typedData.cardIcon]
    : Lucide.Box;

  return (
    <div
      className="clay-shape relative rounded-[var(--borderRadius-lg)] bg-[var(--surface-raised)] border border-[var(--border-control)] flex flex-col"
      style={{
        width: isExpanded ? 420 : 280,
        minHeight: isExpanded ? 320 : 160,
        boxShadow,
        opacity,
        transition: 'width 300s ease, min-height 300s ease, box-shadow 200s ease',
        zIndex: isExpanded ? 1000 : 1,
      }}
    >
      <Handle type="target" position={Position.Top} className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)] border-2 border-[var(--surface-raised)]" />
      <Handle type="target" position={Position.Left} className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)] border-2 border-[var(--surface-raised)]" />

      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-[var(--border-subtle)] bg-[var(--surface-panel)] rounded-t-[var(--borderRadius-lg)]">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded bg-[var(--surface-inset)] text-[var(--accent-primary-default)]">
            <IconComponent size={16} />
          </div>
          <span className="font-sora font-bold text-xs text-[var(--text-primary)] truncate max-w-[160px]">
            {typedData.title || 'Card Node'}
          </span>
        </div>
        <button
          onClick={() => {
            const nextMode = isExpanded ? 'compact' : 'expanded';
            setExpandedNodeId(nextMode === 'expanded' ? id : null);
            updateNodeData(id, { viewMode: nextMode });
          }}
          className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] px-2 py-0.5 rounded bg-[var(--surface-inset)]"
        >
          {isExpanded ? 'Collapse' : 'Expand'}
        </button>
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col gap-2">
        <p className="font-inter text-xs text-[var(--text-muted)] leading-relaxed">
          {typedData.description || 'No description provided.'}
        </p>

        {isExpanded && typedData.content && (
          <div className="mt-2 p-3 bg-[var(--surface-inset)] rounded border border-[var(--border-subtle)] font-mono text-[11px] text-[var(--text-primary)] whitespace-pre-wrap">
            {typedData.content}
          </div>
        )}
      </div>

      <Handle type="source" position={Position.Bottom} className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)] border-2 border-[var(--surface-raised)]" />
      <Handle type="source" position={Position.Right} className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)] border-2 border-[var(--surface-raised)]" />
    </div>
  );
});

CardNode.displayName = 'CardNode';

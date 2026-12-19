import React, { useState } from 'react';
import { NodeProps, NodeResizer } from '@xyflow/react';
import { useCanvasStore } from '../../store/canvasStore';
import { NodeData } from '../../types';
import { descendantIds } from '../../domains/architecture/groups';

export const GroupNode: React.FC<NodeProps> = (props) => {
  const { id, selected } = props;
  const data = props.data as NodeData;
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState<string>(data.title || 'Group');
  const { nodes, updateNodeData, toggleGroupCollapsed, selectGroupContents, searchQuery, searchResults, isPresenting } = useCanvasStore();

  const isSearchActive = searchQuery.length > 0;
  const isMatch = isSearchActive && searchResults.includes(id);

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPresenting) return;
    setTitle(data.title || 'Group');
    setIsEditing(true);
  };

  const handleBlur = () => {
    setIsEditing(false);
    updateNodeData(id, { title });
  };

  const childrenCount = descendantIds(nodes, id).length;
  const collapsed = data.collapsed === true;

  return (
    <div
      className={`group-node rounded-[var(--borderRadius-lg)] border-2 border-dashed h-full w-full relative transition-all duration-300 ${
        selected ? 'ring-2 ring-[var(--accent-primary-default)]' : ''
      }`}
      style={{
        backgroundColor: data.groupFill || 'var(--accent-primary-subtle)',
        border: selected ? '2px solid var(--accent-primary-default)' : isMatch ? '2px solid var(--status-info)' : `2px dashed ${data.groupStroke || 'var(--accent-primary-default)'}`,
        opacity: (typeof data.groupOpacity === 'number' ? data.groupOpacity : 1) * (isPresenting ? Number(data.presentationOpacity ?? 1) : 1),
        transition: 'opacity 350ms ease',
      }}
      onDoubleClick={handleDoubleClick}
    >
      {typeof data.presentationOrderBadge === 'number' && <span className="absolute -right-2 -top-2 z-30 flex h-6 min-w-6 items-center justify-center rounded-full border border-[var(--border-control)] bg-[var(--accent-primary-default)] px-1 text-[11px] font-bold text-[var(--text-on-accent)] shadow-[var(--elevation-2)]">{data.presentationOrderBadge}</span>}
      <div className="absolute top-2 left-3 right-9 flex items-center gap-2 z-10">
        {isEditing ? (
          <input
            autoFocus
            className="nodrag nopan bg-transparent border-none outline-none font-mono font-bold text-sm text-[var(--accent-primary-default)]"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={(e) => { if (e.key === 'Enter') handleBlur(); if (e.key === 'Escape') { setTitle(data.title || 'Group'); setIsEditing(false); } }}
          />
        ) : (
          <span className="font-mono font-bold text-sm text-[var(--accent-primary-default)]/80 select-none">
            {data.title || 'Group'}
          </span>
        )}
      </div>

      <div className="absolute top-1 right-1 z-10 flex gap-1">
        <button onClick={(event) => { event.stopPropagation(); selectGroupContents(id); }} className="nodrag nopan rounded px-1.5 py-1 text-[10px] text-[var(--text-secondary)] hover:bg-[var(--surface-raised)]" title="Select all inside this group">Select inside</button>
        <button onClick={(event) => { event.stopPropagation(); toggleGroupCollapsed(id); }} className="nodrag nopan rounded px-1.5 py-1 text-xs text-[var(--text-secondary)] hover:bg-[var(--surface-raised)]" title={collapsed ? 'Expand group' : 'Collapse group'}>{collapsed ? '▸' : '▾'}{collapsed ? ` ${childrenCount}` : ''}</button>
      </div>

      <NodeResizer
        isVisible={!!selected}
        minWidth={100}
        minHeight={100}
        handleStyle={{ width: 8, height: 8, backgroundColor: 'var(--accent-primary-default)', borderRadius: '2px' }}
        lineStyle={{ borderColor: 'var(--accent-primary-default)', borderWidth: 1 }}
        onResizeStart={() => useCanvasStore.getState().pushHistory()}
      />
      {collapsed && <span className="absolute bottom-2 left-3 text-xs text-[var(--text-secondary)]">{childrenCount} hidden items</span>}
    </div>
  );
};

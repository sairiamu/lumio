import React, { useState, useRef, useEffect, useCallback, memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { useCanvasStore } from '../../store/canvasStore';
import { useTrackedRelations } from '../../hooks/useTrackedRelations';
import { NodeData } from '../../types';
import { resolveNodeAppearance } from '../../design/resolvers/nodeResolver';
import * as Lucide from 'lucide-react';
import { CatalogIcon } from '../icons/CatalogIcon';

export interface BaseNodeProps extends NodeProps {
  children?: React.ReactNode;
  clayColor?: string;
  contentStyle?: React.CSSProperties;
  hideHeader?: boolean;
  contentClassName?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const BaseNode: React.FC<BaseNodeProps> = memo((props) => {
  const { id, data, selected, children, contentStyle, hideHeader, contentClassName, className, style } = props;
  const typedData = data as NodeData;
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<NodeData>(typedData);
  const {
    nodes,
    setNodes,
    searchQuery,
    searchResults,
    isPresenting,
  } = useCanvasStore();
  const editRef = useRef<HTMLDivElement>(null);
  const { glowNodeIds, trackedNodeId } = useTrackedRelations();

  const isTracked = glowNodeIds.includes(id);
  const isOrigin = trackedNodeId === id;

  const isSearchActive = searchQuery.length > 0;
  const isMatch = isSearchActive && searchResults.includes(id);

  let opacity = 1;
  if (isSearchActive && !isMatch) {
    opacity = 0.25;
  }

  const { width: measuredWidth = 150, height: measuredHeight = 80 } = props as any;

  const scale = Math.min(measuredWidth / 150, measuredHeight / 80);
  const titleSize = Math.max(11, Math.min(17, 14 * scale));
  const bodySize = Math.max(9, Math.min(12, 10 * scale));

  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPresenting) return;
    setIsEditing(true);
    setEditData(typedData);
  }, [typedData, isPresenting]);

  const handleSave = useCallback(() => {
    setIsEditing(false);
    useCanvasStore.getState().pushHistory();
    const updatedNodes = nodes.map((n) => {
      if (n.id === id) {
        return {
          ...n,
          data: {
            ...n.data,
            title: editData.title,
            description: editData.description,
          },
        };
      }
      return n;
    });
    setNodes(updatedNodes);
  }, [id, editData, nodes, setNodes]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (editRef.current && !editRef.current.contains(event.target as Node)) {
        if (isEditing) handleSave();
      }
    };
    if (isEditing) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isEditing, handleSave]);

  const appearance = resolveNodeAppearance({ ...typedData, clayColor: props.clayColor || typedData.clayColor }, props.type);
  const fillColor = appearance.fill;
  const labelColor = appearance.labelColor;

  const boxShadow = selected
    ? '0 0 0 3px var(--accent-primary-default), 0 0 24px 6px var(--accent-primary-subtle)'
    : isTracked
      ? isOrigin
        ? '0 0 0 3px var(--accent-primary-default), 0 0 24px 6px var(--accent-primary-subtle)'
        : '0 0 0 2px var(--status-success), 0 0 16px 4px rgba(16,185,129,0.3)'
      : 'var(--elevation-2)';

  const handleClick = useCallback((e: React.MouseEvent) => {}, []);


  return (
    <div
      onDoubleClick={handleDoubleClick}
      onClick={handleClick}
      className={`clay-shape group relative ${appearance.framed ? 'rounded-[var(--borderRadius-lg)]' : 'rounded-none hover:outline hover:outline-1 hover:outline-[var(--border-control)]'} ${className || typedData.className || ''}`}
      style={{
        ...({ '--node-label-color': labelColor } as React.CSSProperties),
        width: '100%',
        height: '100%',
        backgroundColor: fillColor,
        border: appearance.framed ? `2px solid ${selected ? 'var(--accent-primary-default)' : appearance.stroke}` : 'none',
        outline: !appearance.framed && selected ? '1px solid var(--accent-primary-default)' : undefined,
        boxShadow: appearance.framed ? boxShadow : 'none',
        opacity: opacity * (typeof typedData.opacity === 'number' ? typedData.opacity : 1) * (isPresenting ? Number(typedData.presentationOpacity ?? 1) : 1),
        transition: 'box-shadow 200ms ease, border-color 200ms ease, opacity 350ms ease',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '12px',
        color: labelColor,
        cursor: 'pointer',
        ...style,
      }}
    >
      {typeof typedData.presentationOrderBadge === 'number' && <span className="absolute -right-2 -top-2 z-30 flex h-6 min-w-6 items-center justify-center rounded-full border border-[var(--border-control)] bg-[var(--accent-primary-default)] px-1 text-[11px] font-bold text-[var(--text-on-accent)] shadow-[var(--elevation-2)]">{typedData.presentationOrderBadge}</span>}
      <Handle type="target" position={Position.Top} className={`${appearance.framed ? '' : 'node-connection-handle'} w-2.5 h-2.5 rounded-full bg-[var(--border-strong)] border-2 border-[var(--surface-raised)]`} />
      <Handle type="target" position={Position.Left} className={`${appearance.framed ? '' : 'node-connection-handle'} w-2.5 h-2.5 rounded-full bg-[var(--border-strong)] border-2 border-[var(--surface-raised)]`} />

      {isEditing ? (
        <div ref={editRef} className="flex flex-col gap-2 w-full h-full justify-center" onClick={(e) => e.stopPropagation()}>
          <input
            type="text"
            className="w-full bg-[var(--surface-inset)] border border-[var(--border-control)] px-2 py-1 rounded text-xs font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--accent-primary-default)]"
            value={editData.title}
            onChange={(e) => setEditData({ ...editData, title: e.target.value })}
            autoFocus
          />
          <textarea
            className="w-full bg-[var(--surface-inset)] border border-[var(--border-control)] px-2 py-1 rounded text-[10px] text-[var(--text-muted)] outline-none resize-none focus:border-[var(--accent-primary-default)]"
            rows={2}
            value={editData.description}
            onChange={(e) => setEditData({ ...editData, description: e.target.value })}
          />
          <button
            onClick={handleSave}
            className="self-end px-3 py-1 bg-[var(--accent-primary-default)] text-[var(--text-on-accent)] rounded text-[10px] font-semibold hover:opacity-90"
          >
            Done
          </button>
        </div>
      ) : children ? (
        <div className={`w-full h-full flex flex-col items-center justify-center ${contentClassName || ''}`} style={contentStyle}>
          {children}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center w-full h-full overflow-hidden" style={contentStyle}>
          {typedData.cardIcon && <div className="mb-1 text-[var(--accent-primary-default)]"><CatalogIcon icon={typedData.cardIcon} size={Math.max(16, Math.min(28, 20 * scale))} /></div>}
          <div
            className="font-sora font-bold tracking-tight line-clamp-2 w-full px-1"
            style={{ fontSize: `${titleSize}px`, color: labelColor, overflowWrap: 'anywhere' }}
            title={typedData.title}
          >
            {typedData.title || 'Untitled Node'}
          </div>
          {typedData.description && (
            <div
              className="font-inter line-clamp-2 w-full px-1 mt-0.5"
              style={{ fontSize: `${bodySize}px`, color: labelColor }}
              title={typedData.description}
            >
              {typedData.description}
            </div>
          )}
        </div>
      )}

      <Handle type="source" position={Position.Bottom} className={`${appearance.framed ? '' : 'node-connection-handle'} w-2.5 h-2.5 rounded-full bg-[var(--border-strong)] border-2 border-[var(--surface-raised)]`} />
      <Handle type="source" position={Position.Right} className={`${appearance.framed ? '' : 'node-connection-handle'} w-2.5 h-2.5 rounded-full bg-[var(--border-strong)] border-2 border-[var(--surface-raised)]`} />
    </div>
  );
});

BaseNode.displayName = 'BaseNode';

import React from 'react';
import { useViewport } from '@xyflow/react';
import { useCanvasStore } from '../../store/canvasStore';
import { Layers, Maximize, MousePointer2, Pencil } from 'lucide-react';

export const StatusBar: React.FC = () => {
  const { nodes, canvasMode, trackedNodeId } = useCanvasStore();
  const { zoom } = useViewport();
  const displayZoom = Math.round((zoom ?? 1) * 100);

  return (
    <div className="h-6 bg-[var(--bg-surface)] border-t border-[var(--border-default)] flex items-center justify-between px-3 text-[10px] text-[var(--text-muted)] select-none z-40">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          {canvasMode === 'diagram' ? (
            <MousePointer2 className="w-3 h-3 text-[var(--accent-primary)]" />
          ) : (
            <Pencil className="w-3 h-3 text-[var(--accent-primary)]" />
          )}
          <span className="capitalize">{canvasMode === 'diagram' ? 'System Workbench' : 'Freehand'} Mode</span>
        </div>

        <div className="flex items-center gap-1.5">
          <Layers className="w-3 h-3" />
          <span>{nodes.length} Elements</span>
        </div>
      </div>

      {trackedNodeId && (
        <div className="absolute left-1/2 -translate-x-1/2 px-3 py-0.5 bg-[var(--accent-primary)] text-white rounded font-semibold flex items-center gap-2 shadow border border-[var(--border-default)]">
          <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
          <span>Tracking Relations — Press Esc to clear</span>
        </div>
      )}

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <Maximize className="w-3 h-3" />
          <span>{displayZoom}%</span>
        </div>
      </div>
    </div>
  );
};

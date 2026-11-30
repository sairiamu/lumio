import React from 'react';
import { useViewport } from '@xyflow/react';
import { useCanvasStore } from '../../store/canvasStore';
import { Plate, Led, Lcd } from '../../design/primitives';
import { MousePointer2, Pencil } from 'lucide-react';

export const StatusBar: React.FC = () => {
  const { nodes, canvasMode, trackedNodeId } = useCanvasStore();
  const { zoom } = useViewport();
  const displayZoom = Math.round((zoom ?? 1) * 100);

  return (
    <div data-flush className="h-full bg-[var(--surface-panel)] flex items-center justify-between px-3 text-[11px] text-[var(--text-muted)] select-none">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Led status="ok" />
          <Plate>
            {canvasMode === 'diagram' ? 'System Workbench' : 'Freehand'} Mode
          </Plate>
        </div>

        <Lcd value={`${nodes.length} Elements`} label="Capacity" />
      </div>

      {trackedNodeId && (
        <div className="absolute left-1/2 -translate-x-1/2 px-3 py-0.5 bg-[var(--accent-blue-default)] text-white rounded font-semibold flex items-center gap-2 shadow border border-[var(--border-default)]">
          <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
          <span>Tracking Relations — Press Esc to clear</span>
        </div>
      )}

      <div className="flex items-center gap-4">
        <Lcd value={`${displayZoom}%`} label="Zoom" />
      </div>
    </div>
  );
};

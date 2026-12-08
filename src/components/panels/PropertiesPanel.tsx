import React from 'react';
import { useCanvasStore } from '../../store/canvasStore';
import { Settings2, X } from 'lucide-react';
import { ColourPicker } from './ColourPicker';
import { EdgePropertiesPanel } from './EdgePropertiesPanel';
import { SemanticIdentity } from './SemanticIdentity';
import { DynamicCatalogProperties } from './DynamicCatalogProperties';
import { Panel, ScrollArea, Plate } from '../../design/primitives';

export const PropertiesPanel: React.FC = () => {
  const { nodes, edges, selectedNodeIds, selectedEdgeIds, deselectAll } = useCanvasStore();
  const selectedNode = nodes.find((n) => selectedNodeIds.includes(n.id));
  const selectedEdge = edges.find((e) => selectedEdgeIds.includes(e.id));

  return (
    <Panel elevation={2} className="w-full h-full rounded-none border-0 border-l border-[var(--border-default)] flex flex-col min-h-0 nowheel nopan nodrag bg-[var(--surface-panel)]">
      <div className="sticky top-0 z-20 bg-[var(--surface-panel)] border-b border-[var(--border-default)] p-3">
        <div className="flex items-center justify-between">
          <Plate className="flex items-center gap-2">
            <Settings2 size={14} />
            <span>Properties Inspector</span>
          </Plate>
          <button type="button" onClick={deselectAll} aria-label="Close properties inspector" className="p-1 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-raised)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]">
            <X size={16} />
          </button>
        </div>
      </div>

      <ScrollArea className="p-4 flex flex-col gap-6 flex-1 min-h-0 overflow-y-auto custom-scrollbar">
        {!selectedNode && !selectedEdge ? (
          <div className="text-center py-12 text-[var(--text-muted)] text-[11px] font-mono uppercase tracking-wider">
            Select an element to inspect
          </div>
        ) : selectedNode ? (
          <>
            <SemanticIdentity />
            <DynamicCatalogProperties />
            <div className="h-px w-full bg-[var(--border-default)] my-1" />
            <ColourPicker mode="node" />
          </>
        ) : (
          <EdgePropertiesPanel />
        )}
      </ScrollArea>
    </Panel>
  );
};

import React from 'react';
import { useCanvasStore } from '../../store/canvasStore';
import { Settings2 } from 'lucide-react';
import { ColourPicker } from './ColourPicker';
import { EdgePropertiesPanel } from './EdgePropertiesPanel';
import { SemanticIdentity } from './SemanticIdentity';
import { DynamicCatalogProperties } from './DynamicCatalogProperties';
import { Panel, ScrollArea, Plate } from '../../design/primitives';

export const PropertiesPanel: React.FC = () => {
  const { nodes, edges, selectedNodeIds, selectedEdgeIds } = useCanvasStore();
  const selectedNode = nodes.find((n) => selectedNodeIds.includes(n.id));
  const selectedEdge = edges.find((e) => selectedEdgeIds.includes(e.id));

  return (
    <Panel elevation={2} className="w-full h-full rounded-none border-0 border-l border-[var(--border-default)] flex flex-col min-h-0 nowheel nopan nodrag">
      <div className="sticky top-0 z-20 bg-[var(--surface-panel)] border-b border-[var(--border-default)] p-3">
        <Plate className="flex items-center gap-2">
          <Settings2 size={14} />
          <span>Properties Inspector</span>
        </Plate>
      </div>

      <ScrollArea className="p-4 flex flex-col gap-6 flex-1 min-h-0 overflow-y-auto">
        {!selectedNode && !selectedEdge ? (
          <div className="text-center py-10 text-[var(--text-muted)] text-[11px]">
            Select an element to edit its properties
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

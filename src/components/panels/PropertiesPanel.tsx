import React from 'react';
import { useCanvasStore } from '../../store/canvasStore';
import { Settings2, X, FolderOpen } from 'lucide-react';
import { ColourPicker } from './ColourPicker';
import { EdgePropertiesPanel } from './EdgePropertiesPanel';
import { SemanticIdentity } from './SemanticIdentity';
import { DynamicCatalogProperties } from './DynamicCatalogProperties';
import { Panel, ScrollArea, Plate } from '../../design/primitives';
import { ProjectFilesPanel } from './ProjectFilesPanel';

const NodeSpecificControls: React.FC<{ node: import('../../types').NodeData; nodeId: string; nodeType?: string }> = ({ node, nodeId, nodeType }) => {
  const updateNodeData = useCanvasStore(state => state.updateNodeData);
  const isText = nodeType === 'text';
  const isLibraryIcon = nodeType === 'universal' && node.shapeLibraryIcon === true;
  const isCard = nodeType === 'card';
  const isGroup = nodeType === 'group';
  if (!isText && !isLibraryIcon && !isCard && !isGroup) return null;
  const fieldClass = 'w-full rounded-[var(--borderRadius-sm)] border border-[var(--border-control)] bg-[var(--surface-inset)] px-2 py-1.5 text-xs text-[var(--text-primary)]';
  return <div className="flex flex-col gap-3 border-t border-[var(--border-default)] pt-3">
    {isText && <>
      <label className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">Font size<input className={fieldClass} type="number" min={8} max={96} value={node.fontSize ?? 14} onChange={event => updateNodeData(nodeId, { fontSize: Number(event.target.value) })} /></label>
      <label className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">Weight<select className={fieldClass} value={node.fontWeight ?? 600} onChange={event => updateNodeData(nodeId, { fontWeight: Number(event.target.value) })}><option value={400}>Regular</option><option value={500}>Medium</option><option value={600}>Semi-bold</option><option value={700}>Bold</option></select></label>
      <label className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">Text colour<input className={fieldClass} value={node.textColor ?? 'var(--text-primary)'} onChange={event => updateNodeData(nodeId, { textColor: event.target.value })} /></label>
      <label className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">Alignment<select className={fieldClass} value={node.textAlign ?? 'center'} onChange={event => updateNodeData(nodeId, { textAlign: event.target.value as 'left' | 'center' | 'right' })}><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select></label>
    </>}
    {isLibraryIcon && <label className="flex items-center justify-between text-xs text-[var(--text-secondary)]">Show frame<input type="checkbox" checked={node.showFrame === true} onChange={event => updateNodeData(nodeId, { showFrame: event.target.checked })} /></label>}
    {isCard && <>
      <label className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">Card icon (Lucide name, optional)<input className={fieldClass} value={node.cardIcon ?? ''} onChange={event => updateNodeData(nodeId, { cardIcon: event.target.value || undefined })} /></label>
      <label className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">Header band colour<input className={fieldClass} value={node.cardHeaderColor ?? 'var(--accent-primary-default)'} onChange={event => updateNodeData(nodeId, { cardHeaderColor: event.target.value })} /></label>
    </>}
    {isGroup && <>
      <label className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">Group title<input className={fieldClass} value={node.title ?? 'Group'} onChange={event => updateNodeData(nodeId, { title: event.target.value })} /></label>
      <label className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">Fill<input className={fieldClass} value={node.groupFill ?? 'var(--accent-primary-subtle)'} onChange={event => updateNodeData(nodeId, { groupFill: event.target.value })} /></label>
      <label className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">Stroke<input className={fieldClass} value={node.groupStroke ?? 'var(--accent-primary-default)'} onChange={event => updateNodeData(nodeId, { groupStroke: event.target.value })} /></label>
      <label className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">Opacity<input className={fieldClass} type="range" min="0.1" max="1" step="0.05" value={node.groupOpacity ?? 1} onChange={event => updateNodeData(nodeId, { groupOpacity: Number(event.target.value) })} /></label>
    </>}
  </div>;
};

export const PropertiesPanel: React.FC = () => {
  const { nodes, edges, selectedNodeIds, selectedEdgeIds, deselectAll } = useCanvasStore();
  const [activeTab, setActiveTab] = React.useState<'properties' | 'files'>('properties');
  const selectedNode = nodes.find((n) => selectedNodeIds.includes(n.id));
  const selectedEdge = edges.find((e) => selectedEdgeIds.includes(e.id));

  return (
    <Panel elevation={2} className="w-full h-full rounded-none border-0 border-l border-[var(--border-default)] flex flex-col min-h-0 nowheel nopan nodrag bg-[var(--surface-panel)]">
      <div className="sticky top-0 z-20 bg-[var(--surface-panel)] border-b border-[var(--border-default)] p-3">
        <div className="flex items-center justify-between">
          <div role="tablist" aria-label="Inspector panels" className="flex items-center gap-1">
            <button type="button" role="tab" aria-selected={activeTab === 'properties'} onClick={() => setActiveTab('properties')} className={`flex items-center gap-1 rounded px-2 py-1 text-xs ${activeTab === 'properties' ? 'bg-[var(--surface-raised)] text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}><Settings2 size={14} />Properties</button>
            <button type="button" role="tab" aria-selected={activeTab === 'files'} onClick={() => setActiveTab('files')} className={`flex items-center gap-1 rounded px-2 py-1 text-xs ${activeTab === 'files' ? 'bg-[var(--surface-raised)] text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}><FolderOpen size={14} />Project Files</button>
          </div>
          <button type="button" onClick={deselectAll} aria-label="Close properties inspector" className="p-1 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-raised)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]">
            <X size={16} />
          </button>
        </div>
      </div>

      {activeTab === 'files' ? <ProjectFilesPanel /> : <ScrollArea className="p-4 flex flex-col gap-6 flex-1 min-h-0 overflow-y-auto custom-scrollbar">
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
            <NodeSpecificControls node={selectedNode.data} nodeId={selectedNode.id} nodeType={selectedNode.type} />
          </>
        ) : (
          <EdgePropertiesPanel />
        )}
      </ScrollArea>}
    </Panel>
  );
};

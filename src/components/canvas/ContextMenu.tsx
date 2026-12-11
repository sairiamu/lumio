import React, { useEffect, useRef, useState } from 'react';
import { useCanvasStore } from '../../store/canvasStore';
import { useReactFlow } from '@xyflow/react';
import { Waypoints, Group, Ungroup, ZoomIn, LayoutDashboard, X } from 'lucide-react';
import { animateLayoutNodes, autoLayout, autoLayoutSelected, clearLayoutAnimation } from '../../utils/layoutUtils';

interface ContextMenuProps {
  visible: boolean;
  x: number;
  y: number;
  targetNodeId?: string | null;
  onClose: () => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({ visible, x, y, targetNodeId, onClose }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const {
    nodes,
    edges,
    setNodes,
    setEdges,
    updateNodeData,
    trackedNodeId,
    setTrackedNodeId,
    selectedNodeIds,
    presentationLayout,
    togglePresentationNodes,
    groupSelectedNodes,
    ungroupSelectedNodes
  } = useCanvasStore();
  const { deleteElements, fitView } = useReactFlow();
  const [clampedPos, setClampedPos] = useState({ left: x, top: y });
  const [hasPaste, setHasPaste] = useState(false);
  const [showColourPicker, setShowColourPicker] = useState(false);
  const [tempColour, setTempColour] = useState('var(--accent-primary-subtle)');

  useEffect(() => {
    if (!visible) return;

    (async () => {
      try {
        const text = await navigator.clipboard.readText();
        setHasPaste(text.includes('lumio') || text.startsWith('[') || text.startsWith('{'));
      } catch {
        setHasPaste(true); // fallback
      }
    })();

    const el = ref.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      const parent = el.offsetParent as HTMLElement;
      const parentWidth = parent ? parent.clientWidth : window.innerWidth;
      const parentHeight = parent ? parent.clientHeight : window.innerHeight;

      let finalLeft = x;
      let finalTop = y;

      if (x + rect.width > parentWidth) {
        finalLeft = parentWidth - rect.width - 10;
      }
      if (y + rect.height > parentHeight) {
        finalTop = parentHeight - rect.height - 10;
      }

      setClampedPos({ left: Math.max(10, finalLeft), top: Math.max(10, finalTop) });
    }
  }, [visible, x, y]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    if (visible) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [visible, onClose]);

  useEffect(() => {
    if (!visible) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [visible, onClose]);

  const close = () => onClose();

  const handleDuplicate = () => {
    if (targetNodeId) {
      const target = nodes.find(n => n.id === targetNodeId);
      if (target) {
        useCanvasStore.getState().pushHistory();
        const newId = `node_${Date.now()}`;
        const newNode = {
          ...target,
          id: newId,
          position: { x: target.position.x + 30, y: target.position.y + 30 },
          selected: false,
        };
        setNodes([...nodes, newNode]);
      }
    }
    close();
  };

  const handleDelete = () => {
    if (targetNodeId) {
      const target = nodes.find(n => n.id === targetNodeId);
      const targetEdges = edges.filter(e => e.source === targetNodeId || e.target === targetNodeId);
      if (target) {
        deleteElements({ nodes: [target], edges: targetEdges });
        useCanvasStore.getState().deleteSelectedNodes();
      }
    }
    close();
  };

  const handleZoomToNode = () => {
    if (targetNodeId) {
      const target = nodes.find(n => n.id === targetNodeId);
      if (target) {
        fitView({ nodes: [target], duration: 500, padding: 0.4 });
      }
    }
    close();
  };

  const handleAutoLayoutSelected = async () => {
    const ids = selectedNodeIds.length > 0 ? selectedNodeIds : (targetNodeId ? [targetNodeId] : []);
    if (ids.length > 0) {
      const laid = await autoLayoutSelected(nodes, edges, ids, 'AUTO', undefined, { mode: 'tidy' });
      useCanvasStore.getState().pushHistory();
      setNodes(animateLayoutNodes(laid.nodes) as any);
      setEdges(laid.edges);
      window.setTimeout(() => useCanvasStore.getState().setNodes(clearLayoutAnimation(useCanvasStore.getState().nodes)), 320);
      setTimeout(() => {
        const selNodes = laid.nodes.filter(n => ids.includes(n.id));
        fitView({ nodes: selNodes, duration: 400, padding: 0.25 });
      }, 50);
    }
    close();
  };

  const handleAutoLayout = async () => {
    const laid = await autoLayout(nodes, edges, 'AUTO', undefined, { mode: 'tidy' });
    useCanvasStore.getState().pushHistory();
    setNodes(animateLayoutNodes(laid.nodes) as any);
    setEdges(laid.edges);
    window.setTimeout(() => useCanvasStore.getState().setNodes(clearLayoutAnimation(useCanvasStore.getState().nodes)), 320);
    setTimeout(() => fitView({ padding: 0.25, duration: 400 }), 50);
    close();
  };

  const handleTrackRelations = () => {
    if (targetNodeId) {
      setTrackedNodeId(trackedNodeId === targetNodeId ? null : targetNodeId);
    }
    close();
  };

  const handleEditProperties = () => {
    if (targetNodeId) {
      useCanvasStore.getState().setSelectedNodeIds([targetNodeId]);
      useCanvasStore.getState().setIsPanelOpen(true);
    }
    close();
  };

  const handleOpenColour = () => {
    setShowColourPicker(true);
  };

  const applyColour = () => {
    if (targetNodeId) {
      updateNodeData(targetNodeId, { accentColor: tempColour, clayColorOverride: tempColour });
    }
    setShowColourPicker(false);
    close();
  };

  const handleSelectAll = () => {
    useCanvasStore.getState().selectAll();
    close();
  };

  const handleFitView = () => {
    fitView({ duration: 400, padding: 0.25 });
    close();
  };

  const handlePaste = () => {
    useCanvasStore.getState().paste();
    close();
  };

  const handleSaveAsTemplate = () => {
    const name = prompt('Enter template name:', 'Custom Architecture Template');
    if (name) {
      const newTemplate = {
        id: `custom_${Date.now()}`,
        name,
        description: 'Custom user template',
        category: 'Custom',
        thumbnail: '⭐',
        nodes: JSON.parse(JSON.stringify(nodes)),
        edges: JSON.parse(JSON.stringify(edges)),
      };
      useCanvasStore.getState().addCustomTemplate(newTemplate);
    }
    close();
  };

  if (!visible) return null;

  const targetNode = nodes.find(n => n.id === targetNodeId);
  const isGroupNode = targetNode?.type === 'group';
  const canGroup = selectedNodeIds.length >= 2;
  const presentationTargets = targetNodeId && selectedNodeIds.includes(targetNodeId) ? selectedNodeIds : targetNodeId ? [targetNodeId] : [];
  const isInPresentation = presentationTargets.length > 0 && presentationTargets.every((id) => presentationLayout?.nodeOrder.includes(id));

  return (
    <div
      ref={ref}
      className="absolute z-50 p-2 pt-8 glass-panel w-44 max-h-[min(70vh,32rem)] overflow-y-auto custom-scrollbar bg-[var(--surface-panel)] border border-[var(--border-control)] text-sm text-[var(--text-primary)] shadow-[var(--elevation-3)]"
      style={{ left: clampedPos.left, top: clampedPos.top }}
      role="menu"
    >
      <button type="button" onClick={onClose} aria-label="Close context menu" className="absolute right-2 top-2 rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]">
        <X size={14} />
      </button>
      {targetNodeId ? (
        <div className="flex flex-col">
          {isGroupNode ? (
            <button
              className="flex items-center gap-2 text-left px-3 py-2 hover:bg-white/10 rounded transition-colors text-accent"
              onClick={() => { ungroupSelectedNodes(); close(); }}
            >
              <Ungroup size={16} />
              Ungroup
            </button>
          ) : canGroup ? (
            <button
              className="flex items-center gap-2 text-left px-3 py-2 hover:bg-white/10 rounded transition-colors text-accent"
              onClick={() => { groupSelectedNodes(); close(); }}
            >
              <Group size={16} />
              Group Selection
            </button>
          ) : null}

          <div className="my-1 border-t border-white/5" />

          <button className="text-left px-3 py-2 hover:bg-white/10 rounded transition-colors" onClick={() => { togglePresentationNodes(presentationTargets); close(); }}>{isInPresentation ? 'Remove from presentation' : 'Add to presentation'}</button>

          <button className="text-left px-3 py-2 hover:bg-white/10 rounded transition-colors" onClick={handleDuplicate}>Duplicate Node</button>
          <button
            className="flex items-center gap-2 text-left px-3 py-2 hover:bg-white/10 rounded transition-colors"
            style={{ color: 'var(--accent-primary-default)' }}
            onClick={handleTrackRelations}
          >
            <Waypoints size={16} />
            Track Relations
          </button>
          <button
            className="flex items-center gap-2 text-left px-3 py-2 hover:bg-white/10 rounded transition-colors"
            onClick={handleZoomToNode}
          >
            <ZoomIn size={16} className="text-accent" />
            Zoom to Node <span className="ml-auto opacity-50 text-[10px]">Z</span>
          </button>
          <button
            className="flex items-center gap-2 text-left px-3 py-2 hover:bg-white/10 rounded transition-colors"
            onClick={handleAutoLayoutSelected}
          >
            <LayoutDashboard size={16} className="text-accent" />
            Auto Layout Selected
          </button>
          <button className="text-left px-3 py-2 hover:bg-white/10 rounded transition-colors" onClick={handleEditProperties}>Edit Properties</button>
          <button className="text-left px-3 py-2 hover:bg-white/10 rounded transition-colors" onClick={handleOpenColour}>Change Colour</button>
          {showColourPicker && (
            <div className="px-3 py-2">
              <input type="color" value={tempColour} onChange={(e) => setTempColour(e.target.value)} className="w-full h-8 p-0 m-0 cursor-pointer" />
              <div className="flex gap-2 mt-2">
                <button className="flex-1 py-1 bg-accent text-white rounded transition-colors hover:opacity-90" onClick={applyColour}>Apply</button>
                <button className="flex-1 py-1 bg-white/10 text-text rounded transition-colors hover:bg-white/20" onClick={() => setShowColourPicker(false)}>Cancel</button>
              </div>
            </div>
          )}
          <button className="text-left px-3 py-2 rounded mt-1 text-danger hover:bg-danger/10 transition-colors" onClick={handleDelete}>Delete Node</button>
        </div>
      ) : (
        <div className="flex flex-col">
          <button className="text-left px-3 py-2 hover:bg-white/10 rounded transition-colors disabled:opacity-30" onClick={handlePaste} disabled={!hasPaste}>Paste</button>
          <button className="text-left px-3 py-2 hover:bg-white/10 rounded transition-colors" onClick={handleSelectAll}>Select All</button>
          <button className="text-left px-3 py-2 hover:bg-white/10 rounded transition-colors" onClick={handleFitView}>Fit View</button>
          <button
            className="flex items-center gap-2 text-left px-3 py-2 hover:bg-white/10 rounded transition-colors text-accent"
            onClick={handleAutoLayout}
          >
            <LayoutDashboard size={16} />
            Auto Layout
          </button>
          <div className="my-1 border-t border-border" />
          <button className="text-left px-3 py-2 hover:bg-white/10 rounded transition-colors text-accent font-medium" onClick={handleSaveAsTemplate}>Save as Template</button>
        </div>
      )}
    </div>
  );
};

export default ContextMenu;

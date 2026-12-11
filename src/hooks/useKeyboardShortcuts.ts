import { useEffect } from 'react';
import { useReactFlow } from '@xyflow/react';
import { useCanvasStore } from '../store/canvasStore';
import { useFileIO } from './useFileIO';
import { useExport } from './useExport';
import { animateLayoutNodes, autoLayout, autoLayoutSelected, clearLayoutAnimation } from '../utils/layoutUtils';
import { useUiStore } from '../store/uiStore';

export const useKeyboardShortcuts = () => {
  const { deleteElements, zoomIn, zoomOut, setViewport, fitView } = useReactFlow();
  const {
    selectedNodeIds,
    selectedEdgeIds,
    nodes,
    edges,
    setCurrentTool,
    cancelPendingPlacement,
    openArchitectureValidation,
    setTemplateModalOpen,
    setExportModalOpen,
    undo,
    redo,
    copy,
    paste,
    cut,
    duplicate,
    selectAll,
    deselectAll,
    deleteSelectedNodes,
    setIsPanelOpen,
    setIsShapeLibraryOpen,
    setIsArchitectureCatalogOpen,
    setTrackedNodeId,
    projectName,
    groupSelectedNodes,
    ungroupSelectedNodes,
    setIsSearchOpen,
    setSearchQuery,
    toggleCommandPalette,
    toggleGrid,
    setHelpModalOpen,
    expandedNodeId,
    setExpandedNodeId,
    setNodes,
    setEdges,
    preferredLayoutDirection,
    currentLayoutPreset,
    pushHistory
  } = useCanvasStore();
  const currentTool = useUiStore((s) => s.currentTool);
  const isExportModalOpen = useUiStore((s) => s.isExportModalOpen);
  const isShapeLibraryOpen = useUiStore((s) => s.isShapeLibraryOpen);
  const isArchitectureCatalogOpen = useUiStore((s) => s.isArchitectureCatalogOpen);
  const isSearchOpen = useUiStore((s) => s.isSearchOpen);
  const isHelpModalOpen = useUiStore((s) => s.isHelpModalOpen);

  const { saveProject } = useFileIO();
  const { handleCopyToClipboard: copyCanvas } = useExport();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (useCanvasStore.getState().isPresenting) return;
      // Escape cancels an armed canvas tool even when focus moved to another control.
      if (e.key === 'Escape' && currentTool !== 'select') {
        cancelPendingPlacement();
        return;
      }

      if (e.key === 'Escape') {
        const ui = useUiStore.getState();
        const dismiss = [
          ['isCommandPaletteOpen', () => ui.toggleCommandPalette()],
          ['isExportModalOpen', () => ui.setExportModalOpen(false)],
          ['isTemplateModalOpen', () => ui.setTemplateModalOpen(false)],
          ['isHelpModalOpen', () => ui.setHelpModalOpen(false)],
          ['isThemePickerOpen', () => ui.setThemePickerOpen(false)],
          ['isArchitectureValidationModalOpen', () => ui.setArchitectureValidationModalOpen(false)],
          ['isShapeLibraryOpen', () => ui.setIsShapeLibraryOpen(false)],
          ['isArchitectureCatalogOpen', () => ui.setIsArchitectureCatalogOpen(false)],
          ['isSearchOpen', () => { ui.setIsSearchOpen(false); useCanvasStore.getState().setSearchQuery(''); }],
        ] as const;
        const open = dismiss.find(([key]) => ui[key]);
        if (open) { e.preventDefault(); open[1](); return; }
      }

      // Don't trigger shortcuts if user is typing in an input/textarea/contenteditable
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target instanceof HTMLElement && e.target.isContentEditable)
      ) {
        if (e.key === 'Escape' && isSearchOpen) {
          setIsSearchOpen(false);
          setSearchQuery('');
        }
        return;
      }

      if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 'g') {
        e.preventDefault();
        openArchitectureValidation();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        setTemplateModalOpen(true);
        return;
      }

      // Meta/Ctrl shortcuts
      if (e.ctrlKey || e.metaKey) {
        if (e.shiftKey && e.key.toLowerCase() === 'z') {
          e.preventDefault();
          redo();
          return;
        }

        if (e.shiftKey && e.key.toLowerCase() === 'g') {
          e.preventDefault();
          ungroupSelectedNodes();
          return;
        }

        if (e.shiftKey && e.key.toLowerCase() === 'c') {
          e.preventDefault();
          copyCanvas();
          return;
        }

        if (e.shiftKey && e.key.toLowerCase() === 'l') {
          e.preventDefault();
          if (selectedNodeIds.length > 0) {
            void autoLayoutSelected(nodes, edges, selectedNodeIds, preferredLayoutDirection, currentLayoutPreset, { mode: 'tidy' }).then((laid) => {
              pushHistory();
              setNodes(animateLayoutNodes(laid.nodes) as any);
              setEdges(laid.edges);
              window.setTimeout(() => useCanvasStore.getState().setNodes(clearLayoutAnimation(useCanvasStore.getState().nodes)), 320);
              setTimeout(() => {
                const selNodes = laid.nodes.filter(n => selectedNodeIds.includes(n.id));
                fitView({ nodes: selNodes, duration: 400, padding: 0.25 });
              }, 50);
            });
          }
          return;
        }

        switch (e.key.toLowerCase()) {
          case 'k':
            e.preventDefault();
            toggleCommandPalette();
            break;
          case 'l':
            e.preventDefault();
            void autoLayout(nodes, edges, preferredLayoutDirection, currentLayoutPreset, { mode: 'tidy' }).then((laid) => {
              pushHistory();
              setNodes(animateLayoutNodes(laid.nodes) as any);
              setEdges(laid.edges);
              window.setTimeout(() => useCanvasStore.getState().setNodes(clearLayoutAnimation(useCanvasStore.getState().nodes)), 320);
              setTimeout(() => fitView({ padding: 0.25, duration: 400 }), 50);
            });
            break;
          case 'f':
            e.preventDefault();
            setIsSearchOpen(true);
            break;
          case 'g':
            e.preventDefault();
            groupSelectedNodes();
            break;
          case 'e':
            e.preventDefault();
            setExportModalOpen(true);
            break;
          case 'z':
            e.preventDefault();
            undo();
            break;
          case 'y':
            e.preventDefault();
            redo();
            break;
          case 'c':
            e.preventDefault();
            copy();
            break;
          case 'v':
            e.preventDefault();
            paste();
            break;
          case 'x':
            e.preventDefault();
            cut();
            break;
          case 'a':
            e.preventDefault();
            selectAll();
            break;
          case 'd':
            e.preventDefault();
            duplicate();
            break;
          case 's':
            e.preventDefault();
            saveProject(projectName);
            break;
          case '=':
          case '+':
            e.preventDefault();
            zoomIn({ duration: 200 });
            break;
          case '-':
            e.preventDefault();
            zoomOut({ duration: 200 });
            break;
          case '0':
            e.preventDefault();
            setViewport({ x: 0, y: 0, zoom: 1 }, { duration: 200 });
            break;
        }
        return;
      }

      // Single key shortcuts
      switch (e.key.toLowerCase()) {
        case 'f1':
          e.preventDefault();
          setHelpModalOpen(!isHelpModalOpen);
          break;
        case 'g':
          toggleGrid();
          break;
        case 'v':
          setCurrentTool('select');
          break;
        case 'r':
          setCurrentTool('rect');
          break;
        case 'c':
          setCurrentTool('circle');
          break;
        case 'd':
          setCurrentTool('diamond');
          break;
        case 't':
          setCurrentTool('text');
          break;
        case 'k':
          setCurrentTool('card');
          break;
        case 'p':
          setCurrentTool('draw');
          break;
        case 'e':
          if (e.shiftKey && selectedNodeIds.length === 1) {
            e.preventDefault();
            setExpandedNodeId(expandedNodeId === selectedNodeIds[0] ? null : selectedNodeIds[0]);
          } else {
            setCurrentTool('eraser');
          }
          break;
        case 'l':
          setIsShapeLibraryOpen(!isShapeLibraryOpen);
          setIsArchitectureCatalogOpen(false);
          break;
        case 'a':
          setIsArchitectureCatalogOpen(!isArchitectureCatalogOpen);
          setIsShapeLibraryOpen(false);
          break;
        case 'z':
          if (selectedNodeIds.length === 1) {
            e.preventDefault();
            const node = nodes.find(n => n.id === selectedNodeIds[0]);
            if (node) {
              fitView({ nodes: [node], duration: 800, padding: 0.5 });
            }
          }
          break;
        case 'delete':
        case 'backspace':
          if (selectedNodeIds.length > 0 || selectedEdgeIds.length > 0) {
            const nodesToDelete = nodes.filter((n) => selectedNodeIds.includes(n.id));
            const edgesToDelete = edges.filter((e) =>
              selectedEdgeIds.includes(e.id) ||
              selectedNodeIds.includes(e.source) ||
              selectedNodeIds.includes(e.target)
            );

            deleteElements({ nodes: nodesToDelete, edges: edgesToDelete });
            deleteSelectedNodes();
          }
          break;
        case 'escape':
          if (isExportModalOpen) {
            setExportModalOpen(false);
          } else {
            deselectAll();
            setIsPanelOpen(false);
            setTrackedNodeId(null);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    deleteElements,
    selectedNodeIds,
    selectedEdgeIds,
    nodes,
    edges,
    setCurrentTool,
    currentTool,
    cancelPendingPlacement,
    openArchitectureValidation,
    setTemplateModalOpen,
    setExportModalOpen,
    isExportModalOpen,
    undo,
    redo,
    copy,
    paste,
    cut,
    duplicate,
    selectAll,
    deselectAll,
    setIsPanelOpen,
    isShapeLibraryOpen,
    setIsShapeLibraryOpen,
    isArchitectureCatalogOpen,
    setIsArchitectureCatalogOpen,
    zoomIn,
    zoomOut,
    setViewport,
    deleteSelectedNodes,
    setTrackedNodeId,
    saveProject,
    projectName,
    groupSelectedNodes,
    ungroupSelectedNodes,
    setIsSearchOpen,
    isSearchOpen,
    setSearchQuery,
    toggleCommandPalette,
    toggleGrid,
    isHelpModalOpen,
    setHelpModalOpen,
    expandedNodeId,
    setExpandedNodeId,
    setNodes,
    preferredLayoutDirection,
    currentLayoutPreset
  ]);
};

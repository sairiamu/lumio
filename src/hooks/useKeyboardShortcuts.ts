import { useEffect } from 'react';
import { useReactFlow } from '@xyflow/react';
import { useCanvasStore } from '../store/canvasStore';
import { useFileIO } from './useFileIO';
import { useExport } from './useExport';
import { autoLayout, autoLayoutSelected } from '../utils/layoutUtils';

export const useKeyboardShortcuts = () => {
  const { deleteElements, zoomIn, zoomOut, setViewport, fitView } = useReactFlow();
  const {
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
    deleteSelectedNodes,
    setIsPanelOpen,
    isShapeLibraryOpen,
    setIsShapeLibraryOpen,
    isArchitectureCatalogOpen,
    setIsArchitectureCatalogOpen,
    setTrackedNodeId,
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
    currentLayoutPreset,
    pushHistory
  } = useCanvasStore();

  const { saveProject } = useFileIO();
  const { handleCopyToClipboard: copyCanvas } = useExport();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Escape cancels an armed canvas tool even when focus moved to another control.
      if (e.key === 'Escape' && currentTool !== 'select') {
        cancelPendingPlacement();
        return;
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
            pushHistory();
            const laid = autoLayoutSelected(nodes, edges, selectedNodeIds, preferredLayoutDirection, currentLayoutPreset);
            setNodes(laid as any);
            setTimeout(() => {
              const selNodes = laid.filter(n => selectedNodeIds.includes(n.id));
              fitView({ nodes: selNodes, duration: 400, padding: 0.25 });
            }, 50);
          }
          return;
        }

        switch (e.key.toLowerCase()) {
          case 'p':
          case 'k':
            e.preventDefault();
            toggleCommandPalette();
            break;
          case 'l':
            e.preventDefault();
            pushHistory();
            const laid = autoLayout(nodes, edges, preferredLayoutDirection, currentLayoutPreset);
            setNodes(laid as any);
            setTimeout(() => fitView({ padding: 0.25, duration: 400 }), 50);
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

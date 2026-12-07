import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  Connection,
  Edge,
  EdgeChange,
  Node,
  NodeChange,
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  OnNodesChange,
  OnEdgesChange,
  OnConnect
} from '@xyflow/react';
import { CanvasState, CanvasMode, ToolType, ShapeStyle, Stroke, NodeData, EdgeData, ProjectMetadata } from '../types';
import { NodeSemantic } from '../types/semantic';
import { ThemeName } from '../themes/themes';
import { Template } from '../data/templates';
import { catalogRegistry } from '../data/architectureCatalog';
import { RelationshipConstraint } from '../types/catalog';
import { EdgeRelationshipType } from '../types/semantic';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface HistorySnapshot {
  nodes: Node<NodeData>[];
  edges: Edge<EdgeData>[];
  freehandStrokes: Stroke[];
}

interface CanvasStore extends CanvasState {
  recentProjects: string[];
  addRecentProject: (path: string) => void;
  setNodes: (nodes: Node<NodeData>[]) => void;
  setEdges: (edges: Edge<EdgeData>[]) => void;
  setSelectedNodeIds: (selectedNodeIds: string[]) => void;
  setSelectedEdgeIds: (selectedEdgeIds: string[]) => void;
  onNodesChange: OnNodesChange<Node<NodeData>>;
  onEdgesChange: OnEdgesChange<Edge<EdgeData>>;
  onConnect: OnConnect;
  updateNodeData: (nodeId: string, data: Partial<NodeData>) => void;
  updateEdgeData: (edgeId: string, data: Partial<EdgeData>) => void;
  setCanvasMode: (mode: CanvasMode) => void;
  setCurrentTool: (tool: ToolType) => void;
  placeNodeAt: (center: { x: number; y: number }) => string | null;
  cancelPendingPlacement: () => void;
  openArchitectureValidation: () => void;
  setShapeStyle: (style: Partial<ShapeStyle>) => void;
  setPenColor: (color: string) => void;
  setPenWidth: (width: number) => void;
  addFreehandStroke: (stroke: Stroke) => void;
  setFreehandStrokes: (strokes: Stroke[]) => void;
  clearFreehandStrokes: () => void;
  toggleGrid: () => void;
  setZoomLevel: (zoom: number) => void;
  isExportModalOpen: boolean;
  setExportModalOpen: (open: boolean) => void;
  isThemePickerOpen: boolean;
  setThemePickerOpen: (open: boolean) => void;
  isPanelOpen: boolean;
  setIsPanelOpen: (open: boolean) => void;
  togglePanelOpen: () => void;
  isShapeLibraryOpen: boolean;
  setIsShapeLibraryOpen: (open: boolean) => void;
  isArchitectureCatalogOpen: boolean;
  setIsArchitectureCatalogOpen: (open: boolean) => void;
  pendingCatalogItemId: string | null;
  setPendingCatalogItemId: (id: string | null) => void;
  pendingNodeType: string | null;
  setPendingNodeType: (type: string | null) => void;
  pendingNodeTitle: string | null;
  setPendingNodeTitle: (title: string | null) => void;
  pendingNodeSemantic: NodeSemantic | null;
  setPendingNodeSemantic: (semantic: NodeSemantic | null) => void;
  trackedNodeId: string | null;
  setTrackedNodeId: (id: string | null) => void;
  projectName: string;
  projectPath: string | null;
  projectMetadata: ProjectMetadata;
  isDirty: boolean;
  setProjectName: (name: string) => void;
  setProjectPath: (path: string | null) => void;
  setProjectMetadata: (metadata: Partial<ProjectMetadata>) => void;
  setIsDirty: (dirty: boolean) => void;
  setAlignmentGuides: (guides: { x?: number; y?: number }) => void;
  deleteSelectedNodes: () => void;
  deselectAll: () => void;
  undo: () => void;
  redo: () => void;
  pushHistory: () => void;
  past: HistorySnapshot[];
  future: HistorySnapshot[];
  clipboard: { nodes: Node<NodeData>[]; edges: Edge<EdgeData>[] } | null;
  copy: () => void;
  paste: () => void;
  cut: () => void;
  duplicate: () => void;
  selectAll: () => void;
  currentTheme: ThemeName;
  setTheme: (theme: ThemeName) => void;
  isTemplateModalOpen: boolean;
  setTemplateModalOpen: (open: boolean) => void;
  customTemplates: Template[];
  addCustomTemplate: (template: Template) => void;
  deleteCustomTemplate: (id: string) => void;
  isMinimapOpen: boolean;
  toggleMinimap: () => void;
  searchQuery: string;
  searchResults: string[];
  setSearchQuery: (q: string) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  setGridStyle: (style: 'none' | 'dots' | 'lines' | 'crosshatch') => void;
  toggleCommandPalette: () => void;
  isCommandPaletteOpen: boolean;
  groupSelectedNodes: () => void;
  ungroupSelectedNodes: () => void;
  toasts: ToastMessage[];
  addToast: (message: string, type: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
  isHelpModalOpen: boolean;
  setHelpModalOpen: (open: boolean) => void;
  isAppReady: boolean;
  setIsAppReady: (ready: boolean) => void;
  setExpandedNodeId: (id: string | null) => void;
  animationsEnabled: boolean;
  toggleAnimations: () => void;
  pulsingNodeId: string | null;
  setPulsingNodeId: (id: string | null) => void;
  preferredLayoutDirection: 'LR' | 'TB';
  setPreferredLayoutDirection: (dir: 'LR' | 'TB') => void;
  currentLayoutPreset: 'architecture-flow' | 'top-down' | 'compact';
  setCurrentLayoutPreset: (preset: 'architecture-flow' | 'top-down' | 'compact') => void;
  isArchitectureValidationModalOpen: boolean;
  setArchitectureValidationModalOpen: (open: boolean) => void;
  activeValidationResult: any | null;
  setActiveValidationResult: (res: any | null) => void;
}

export const useCanvasStore = create<CanvasStore>()(
  persist(
    (set, get) => ({
      recentProjects: [],
      addRecentProject: (path: string) => {
        set((state) => {
          const filtered = state.recentProjects.filter((p) => p !== path);
          return {
            recentProjects: [path, ...filtered].slice(0, 5),
          };
        });
      },
      nodes: [],
      edges: [],
      selectedNodeIds: [],
      selectedEdgeIds: [],
      canvasMode: 'diagram',
      currentTool: 'select',
      preferredLayoutDirection: 'LR',
      currentLayoutPreset: 'architecture-flow',
      shapeStyle: {
        fill: 'var(--surface-raised)',
        stroke: 'var(--border-control)',
        strokeWidth: 2,
        fontSize: 13,
        fontFamily: 'JetBrains Mono',
        opacity: 1,
      },
      freehandStrokes: [],
      penColor: 'var(--text-primary)',
      penWidth: 3,
      isGridEnabled: true,
      gridStyle: 'dots',
      isCommandPaletteOpen: false,
      zoomLevel: 1,
      isExportModalOpen: false,
      isArchitectureValidationModalOpen: false,
      activeValidationResult: null,
      isThemePickerOpen: false,
      isPanelOpen: false,
      isShapeLibraryOpen: false,
      isArchitectureCatalogOpen: false,
      pendingNodeType: null,
      pendingNodeTitle: null,
      pendingNodeSemantic: null,
      trackedNodeId: null,
      projectName: 'Untitled Project',
      projectPath: null,
      projectMetadata: {
        description: '',
        tags: [],
        createdWith: 'Lumio v1.2',
      },
      isDirty: false,
      alignmentGuides: {},
      isMinimapOpen: false,
      searchQuery: '',
      searchResults: [],
      isSearchOpen: false,
      expandedNodeId: null,
      animationsEnabled: true,
      pulsingNodeId: null,
      past: [],
      future: [],
      clipboard: null,
      currentTheme: (() => {
        const saved = localStorage.getItem('lumio_theme') || localStorage.getItem('lumio-theme');
        if (saved === 'light' || saved === 'dark') return saved as ThemeName;

        if (saved) {
          const lightThemes = ['chalk', 'arctic'];
          return lightThemes.includes(saved) ? 'light' : 'dark';
        }

        return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
      })(),
      isTemplateModalOpen: false,
      customTemplates: JSON.parse(localStorage.getItem('lumio-custom-templates') || '[]'),
      isHelpModalOpen: false,
      isAppReady: false,
      toasts: [],

      setTemplateModalOpen: (isTemplateModalOpen) => set({ isTemplateModalOpen }),
      setPreferredLayoutDirection: (preferredLayoutDirection) => set({ preferredLayoutDirection }),
      setCurrentLayoutPreset: (currentLayoutPreset) => set({ currentLayoutPreset }),

      addCustomTemplate: (template) => {
        set((state) => {
          const newTemplates = [...state.customTemplates, template];
          localStorage.setItem('lumio-custom-templates', JSON.stringify(newTemplates));
          return { customTemplates: newTemplates };
        });
      },

      deleteCustomTemplate: (id) => {
        set((state) => {
          const newTemplates = state.customTemplates.filter((t) => t.id !== id);
          localStorage.setItem('lumio-custom-templates', JSON.stringify(newTemplates));
          return { customTemplates: newTemplates };
        });
      },

      setProjectName: (projectName) => set({ projectName }),
      setProjectPath: (projectPath) => set({ projectPath }),
      setProjectMetadata: (metadata) => set((state) => ({
        projectMetadata: { ...state.projectMetadata, ...metadata }
      })),
      setIsDirty: (isDirty) => set({ isDirty }),
      setAlignmentGuides: (alignmentGuides) => set({ alignmentGuides }),

      setTheme: (theme: ThemeName) => {
        localStorage.setItem('lumio_theme', theme);
        set({ currentTheme: theme });
      },

      setNodes: (nodes) => {
        set({ nodes, isDirty: true });
      },
      setEdges: (edges) => {
        set({ edges, isDirty: true });
      },
      setExportModalOpen: (isExportModalOpen) => set({ isExportModalOpen }),
      setArchitectureValidationModalOpen: (isArchitectureValidationModalOpen) => set({ isArchitectureValidationModalOpen }),
      setActiveValidationResult: (activeValidationResult) => set({ activeValidationResult }),
      setThemePickerOpen: (isThemePickerOpen) => set({ isThemePickerOpen }),
      setIsPanelOpen: (isPanelOpen) => set({ isPanelOpen }),
      togglePanelOpen: () => set((state) => ({ isPanelOpen: !state.isPanelOpen })),
      setIsShapeLibraryOpen: (isShapeLibraryOpen) => set({ isShapeLibraryOpen }),
      setIsArchitectureCatalogOpen: (isArchitectureCatalogOpen) => set({ isArchitectureCatalogOpen }),
      pendingCatalogItemId: null,
      setPendingCatalogItemId: (pendingCatalogItemId) => set({ pendingCatalogItemId }),
      setPendingNodeType: (pendingNodeType) => set({ pendingNodeType }),
      setPendingNodeTitle: (pendingNodeTitle) => set({ pendingNodeTitle }),
      setPendingNodeSemantic: (pendingNodeSemantic) => set({ pendingNodeSemantic }),
      setTrackedNodeId: (trackedNodeId) => set({ trackedNodeId }),
      setSelectedNodeIds: (selectedNodeIds) => set({ selectedNodeIds }),
      setSelectedEdgeIds: (selectedEdgeIds) => set({ selectedEdgeIds }),

      pushHistory: () => {
        const { nodes, edges, freehandStrokes, past } = get();
        const snapshot: HistorySnapshot = {
          nodes: JSON.parse(JSON.stringify(nodes)),
          edges: JSON.parse(JSON.stringify(edges)),
          freehandStrokes: JSON.parse(JSON.stringify(freehandStrokes)),
        };
        const newPast = [...past, snapshot].slice(-50);
        set({ past: newPast, future: [] });
      },

      undo: () => {
        const { past, nodes, edges, freehandStrokes, future } = get();
        if (past.length === 0) return;

        const snapshot = past[past.length - 1];
        const currentSnapshot: HistorySnapshot = {
          nodes: JSON.parse(JSON.stringify(nodes)),
          edges: JSON.parse(JSON.stringify(edges)),
          freehandStrokes: JSON.parse(JSON.stringify(freehandStrokes)),
        };

        set({
          nodes: snapshot.nodes,
          edges: snapshot.edges,
          freehandStrokes: snapshot.freehandStrokes,
          selectedNodeIds: snapshot.nodes.filter((node) => node.selected).map((node) => node.id),
          isPanelOpen: snapshot.nodes.some((node) => node.selected),
          past: past.slice(0, past.length - 1),
          future: [...future, currentSnapshot].slice(-50),
          isDirty: true
        });
      },

      redo: () => {
        const { future, nodes, edges, freehandStrokes, past } = get();
        if (future.length === 0) return;

        const snapshot = future[future.length - 1];
        const currentSnapshot: HistorySnapshot = {
          nodes: JSON.parse(JSON.stringify(nodes)),
          edges: JSON.parse(JSON.stringify(edges)),
          freehandStrokes: JSON.parse(JSON.stringify(freehandStrokes)),
        };

        set({
          nodes: snapshot.nodes,
          edges: snapshot.edges,
          freehandStrokes: snapshot.freehandStrokes,
          selectedNodeIds: snapshot.nodes.filter((node) => node.selected).map((node) => node.id),
          isPanelOpen: snapshot.nodes.some((node) => node.selected),
          future: future.slice(0, future.length - 1),
          past: [...past, currentSnapshot].slice(-50),
          isDirty: true
        });
      },

      onNodesChange: (changes: NodeChange<Node<NodeData>>[]) => {
        const currentNodes = get().nodes;
        const nextNodes = applyNodeChanges<Node<NodeData>>(changes, currentNodes);

        const isActuallyMutating = changes.some(c => c.type !== 'select');

        const normalized = nextNodes.map((node) => {
          const w = (node.width as number) || 0;
          const h = (node.height as number) || 0;

          if (node.type === 'circle') {
            const size = Math.max(w, h) || 60;
            return {
              ...node,
              width: size,
              height: size,
              data: { ...node.data, width: size, height: size }
            };
          }

          if (w || h) {
            return { ...node, data: { ...node.data, width: w, height: h } };
          }
          return node;
        });

        const selectedNodeIds = normalized.filter((node) => node.selected).map((node) => node.id);

        set({
          nodes: normalized,
          selectedNodeIds,
          isPanelOpen: selectedNodeIds.length > 0,
          ...(isActuallyMutating ? { isDirty: true } : {})
        });
      },

      updateNodeData: (nodeId, data) => {
        get().pushHistory();
        set((state) => ({
          nodes: state.nodes.map((node) =>
            node.id === nodeId
              ? { ...node, data: { ...node.data, ...data } }
              : node
          ),
          isDirty: true
        }));
      },

      updateEdgeData: (edgeId, data) => {
        get().pushHistory();
        set((state) => ({
          edges: state.edges.map((edge) =>
            edge.id === edgeId
              ? { ...edge, data: { ...(edge.data || {}), ...data } as EdgeData }
              : edge
          ),
          isDirty: true
        }));
      },

      onEdgesChange: (changes: EdgeChange<Edge<EdgeData>>[]) => {
        const nextEdges = applyEdgeChanges<Edge<EdgeData>>(changes, get().edges);
        const selectedEdgeIds = nextEdges.filter((edge) => edge.selected).map((edge) => edge.id);
        const isActuallyMutating = changes.some(c => c.type !== 'select');
        set({
          edges: nextEdges,
          selectedEdgeIds,
          isPanelOpen: selectedEdgeIds.length > 0 || get().selectedNodeIds.length > 0,
          ...(isActuallyMutating ? { isDirty: true } : {})
        });
      },

      onConnect: (connection: Connection) => {
        get().pushHistory();

        const { nodes } = get();
        const sourceNode = nodes.find(n => n.id === connection.source);
        const targetNode = nodes.find(n => n.id === connection.target);
        let defaultRel: EdgeRelationshipType = 'generic';

        if (sourceNode && targetNode && sourceNode.data?.catalogId) {
          const item = catalogRegistry.getItem(sourceNode.data.catalogId);
          if (item && item.supportedRelationships && item.supportedRelationships.length > 0) {
            const targetCategory = targetNode.data?.semantic?.category;

            for (const rel of item.supportedRelationships) {
              if (typeof rel === 'string') {
                defaultRel = rel;
                break;
              } else {
                const constraint = rel as RelationshipConstraint;
                if (!constraint.targetCategories || (targetCategory && constraint.targetCategories.includes(targetCategory))) {
                  defaultRel = constraint.type;
                  break;
                }
              }
            }
          }
        }

        const newEdge: Edge<EdgeData> = {
          ...connection,
          id: `edge_${Date.now()}`,
          type: 'default',
          data: {
            strokeColor: 'var(--text-muted)',
            strokeWidth: 2,
            strokeStyle: 'solid',
            animated: false,
            lineEnd: 'arrow',
            lineStart: 'none',
            pathType: 'default',
            animationType: 'none',
            animationSpeed: 'normal',
            semantic: {
              relationship: defaultRel,
              metadata: {}
            }
          }
        };
        set({
          edges: addEdge(newEdge, get().edges),
          isDirty: true
        });
      },

      setCanvasMode: (canvasMode) => set({ canvasMode }),

      setCurrentTool: (currentTool) => {
        const canvasMode = (currentTool === 'draw' || currentTool === 'eraser') ? 'freehand' : 'diagram';
        set({
          currentTool,
          canvasMode,
          ...(currentTool !== 'place' ? {
            pendingNodeType: null,
            pendingNodeTitle: null,
            pendingNodeSemantic: null,
            pendingCatalogItemId: null,
          } : {}),
        });
      },

      placeNodeAt: (center) => {
        const state = get();
        const tool = state.currentTool;
        const catalogItem = state.pendingCatalogItemId ? catalogRegistry.getItem(state.pendingCatalogItemId) : null;
        const type = tool === 'place' ? 'universal' : tool;
        if (!['rect', 'circle', 'diamond', 'text', 'card', 'universal'].includes(type)) return null;
        const width = type === 'circle' || type === 'diamond' ? 180 : type === 'card' ? 280 : type === 'universal' ? 100 : 180;
        const height = type === 'circle' || type === 'diamond' ? 180 : type === 'card' ? 160 : type === 'universal' ? 100 : 100;
        const id = `node_${Date.now()}_${state.nodes.length}`;
        const defaultTitles: Record<string, string> = { rect: 'Rectangle', circle: 'Circle', diamond: 'Decision', text: 'Text', card: 'Card' };
        const data: NodeData = {
          title: catalogItem?.displayName || state.pendingNodeTitle || defaultTitles[type] || 'New Node',
          description: catalogItem?.description || '',
          parameters: [], width, height,
          fill: type === 'text' ? 'transparent' : 'var(--surface-raised)',
          ...(type === 'universal' ? { shapeType: catalogItem?.icon || state.pendingNodeType || 'Box' } : {}),
          ...(catalogItem ? { catalogId: catalogItem.id } : {}),
          semantic: catalogItem?.defaultSemantic || state.pendingNodeSemantic || { category: 'generic', metadata: {} },
        };
        const node: Node<NodeData> = {
          id, type, position: { x: center.x - width / 2, y: center.y - height / 2 }, width, height, selected: true, data,
        };
        get().pushHistory();
        set({
          nodes: [...state.nodes.map((existing) => ({ ...existing, selected: false })), node],
          selectedNodeIds: [id], selectedEdgeIds: [], isPanelOpen: true,
          currentTool: 'select', canvasMode: 'diagram',
          pendingNodeType: null, pendingNodeTitle: null, pendingNodeSemantic: null, pendingCatalogItemId: null,
          isDirty: true,
        });
        return id;
      },
      cancelPendingPlacement: () => set({
        currentTool: 'select', canvasMode: 'diagram', pendingNodeType: null, pendingNodeTitle: null,
        pendingNodeSemantic: null, pendingCatalogItemId: null,
      }),
      openArchitectureValidation: () => set((state) => ({ isArchitectureValidationModalOpen: !state.isArchitectureValidationModalOpen })),

      deleteSelectedNodes: () => {
        get().pushHistory();
        const { nodes, selectedNodeIds, edges, selectedEdgeIds } = get();
        set({
          nodes: nodes.filter((node) => !selectedNodeIds.includes(node.id)),
          edges: edges.filter((edge) =>
            !selectedEdgeIds.includes(edge.id) &&
            !selectedNodeIds.includes(edge.source) &&
            !selectedNodeIds.includes(edge.target)
          ),
          selectedNodeIds: [],
          selectedEdgeIds: [],
          isPanelOpen: false,
          isDirty: true
        });
      },

      deselectAll: () => {
        const { nodes, edges } = get();
        set({
          nodes: nodes.map((node) => ({ ...node, selected: false })),
          edges: edges.map((edge) => ({ ...edge, selected: false })),
          selectedNodeIds: [],
          selectedEdgeIds: [],
          isPanelOpen: false,
        });
      },

      setShapeStyle: (style) => {
        get().pushHistory();
        set((state) => ({
          shapeStyle: { ...state.shapeStyle, ...style },
          isDirty: true
        }));
      },

      setPenColor: (penColor) => set({ penColor }),
      setPenWidth: (penWidth) => set({ penWidth }),

      addFreehandStroke: (stroke) => {
        set((state) => ({
          freehandStrokes: [...state.freehandStrokes, stroke],
          isDirty: true
        }));
      },

      setFreehandStrokes: (freehandStrokes) => set({ freehandStrokes, isDirty: true }),

      clearFreehandStrokes: () => {
        get().pushHistory();
        set({ freehandStrokes: [], isDirty: true });
      },

      copy: () => {
        const { nodes, edges, selectedNodeIds, selectedEdgeIds } = get();
        const selectedNodes = nodes.filter((n) => selectedNodeIds.includes(n.id));
        const selectedEdges = edges.filter((e) => selectedEdgeIds.includes(e.id));

        if (selectedNodes.length === 0) return;

        set({
          clipboard: {
            nodes: JSON.parse(JSON.stringify(selectedNodes)),
            edges: JSON.parse(JSON.stringify(selectedEdges))
          }
        });
      },

      paste: () => {
        const { clipboard, nodes, edges } = get();
        if (!clipboard) return;

        get().pushHistory();

        const idMap: Record<string, string> = {};
        const newNodes = clipboard.nodes.map((node) => {
          const newId = `node_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          idMap[node.id] = newId;
          return {
            ...node,
            id: newId,
            position: { x: node.position.x + 20, y: node.position.y + 20 },
            selected: true,
          };
        });

        const newEdges = clipboard.edges.map((edge) => ({
          ...edge,
          id: `edge_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          source: idMap[edge.source] || edge.source,
          target: idMap[edge.target] || edge.target,
          selected: true,
        }));

        const currentNodes = nodes.map(n => ({ ...n, selected: false }));
        const currentEdges = edges.map(e => ({ ...e, selected: false }));

        set({
          nodes: [...currentNodes, ...newNodes],
          edges: [...currentEdges, ...newEdges],
          selectedNodeIds: newNodes.map(n => n.id),
          selectedEdgeIds: newEdges.map(e => e.id),
          isDirty: true
        });
      },

      cut: () => {
        get().copy();
        get().deleteSelectedNodes();
      },

      duplicate: () => {
        const { nodes, edges, selectedNodeIds, selectedEdgeIds } = get();
        const selectedNodes = nodes.filter((n) => selectedNodeIds.includes(n.id));
        const selectedEdges = edges.filter((e) => selectedEdgeIds.includes(e.id));

        if (selectedNodes.length === 0) return;

        get().pushHistory();

        const idMap: Record<string, string> = {};
        const newNodes = selectedNodes.map((node) => {
          const newId = `node_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          idMap[node.id] = newId;
          return {
            ...node,
            id: newId,
            position: { x: node.position.x + 20, y: node.position.y + 20 },
            selected: true,
          };
        });

        const newEdges = selectedEdges.map((edge) => ({
          ...edge,
          id: `edge_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          source: idMap[edge.source] || edge.source,
          target: idMap[edge.target] || edge.target,
          selected: true,
        }));

        const deselectedNodes = nodes.map(n => ({ ...n, selected: false }));
        const deselectedEdges = edges.map(e => ({ ...e, selected: false }));

        set({
          nodes: [...deselectedNodes, ...newNodes],
          edges: [...deselectedEdges, ...newEdges],
          selectedNodeIds: newNodes.map(n => n.id),
          selectedEdgeIds: newEdges.map(e => e.id),
          isDirty: true
        });
      },

      selectAll: () => {
        const { nodes, edges } = get();
        set({
          nodes: nodes.map((node) => ({ ...node, selected: true })),
          edges: edges.map((edge) => ({ ...edge, selected: true })),
          selectedNodeIds: nodes.map((node) => node.id),
          selectedEdgeIds: edges.map((edge) => edge.id),
        });
      },

      toggleGrid: () => set((state) => ({ isGridEnabled: !state.isGridEnabled })),

      setZoomLevel: (zoomLevel) => set({ zoomLevel }),

      toggleMinimap: () => set((state) => ({ isMinimapOpen: !state.isMinimapOpen })),

      setSearchQuery: (searchQuery) => {
        const { nodes } = get();
        const results = searchQuery
          ? nodes
              .filter((n) => n.data?.title?.toLowerCase().includes(searchQuery.toLowerCase()))
              .map((n) => n.id)
          : [];
        set({ searchQuery, searchResults: results });
      },

      setIsSearchOpen: (isSearchOpen) => set({ isSearchOpen }),

      setGridStyle: (gridStyle) => set({ gridStyle }),
      toggleCommandPalette: () => set((state) => ({ isCommandPaletteOpen: !state.isCommandPaletteOpen })),

      addToast: (message, type) => {
        const id = Math.random().toString(36).substring(2, 9);
        set((state) => ({
          toasts: [...state.toasts, { id, message, type }]
        }));
        setTimeout(() => {
          get().removeToast(id);
        }, 2500);
      },
      removeToast: (id) => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id)
        }));
      },
      setHelpModalOpen: (isHelpModalOpen) => set({ isHelpModalOpen }),
      setIsAppReady: (isAppReady) => set({ isAppReady }),
      setExpandedNodeId: (expandedNodeId) => set({ expandedNodeId }),
      toggleAnimations: () => set((state) => ({ animationsEnabled: !state.animationsEnabled })),
      setPulsingNodeId: (pulsingNodeId) => set({ pulsingNodeId }),
      groupSelectedNodes: () => {},
      ungroupSelectedNodes: () => {},
    }),
    {
      name: 'lumio-canvas-storage',
      partialize: (state) => ({
        recentProjects: state.recentProjects,
        customTemplates: state.customTemplates,
        currentTheme: state.currentTheme,
      }),
    }
  )
);

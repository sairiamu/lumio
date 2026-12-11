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
import { CanvasState, CanvasMode, ToolType, ShapeStyle, Stroke, NodeData, EdgeData, EdgePathType, ProjectMetadata } from '../types';
import { NodeSemantic } from '../types/semantic';
import { ThemeName } from '../themes/themes';
import { Template } from '../data/templates';
import { catalogRegistry } from '../data/architectureCatalog';
import { RelationshipConstraint } from '../types/catalog';
import { EdgeRelationshipType } from '../types/semantic';
import { useUiStore } from './uiStore';
import { getNodeTypeForTool } from '../utils/nodePlacement';
import { clampNodeDimensions } from '../design/resolvers/nodeResolver';
import { absolutePosition, copyGroupSelection, descendantIds, groupNodes, ungroupNodes } from '../domains/architecture/groups';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

const readPreferredPathType = (): EdgePathType => {
  const value = localStorage.getItem('lumio-default-path-type');
  return value === 'smoothstep' || value === 'step' || value === 'straight' || value === 'bezier' ? value : 'bezier';
};

interface HistorySnapshot {
  nodes: Node<NodeData>[];
  edges: Edge<EdgeData>[];
  freehandStrokes: Stroke[];
  gridStyle: 'lines' | 'plain';
  isGridEnabled: boolean;
  defaultPathType: EdgePathType;
  presentationLayout?: CanvasState['presentationLayout'];
  presentation?: CanvasState['presentation'];
}

interface CanvasStore extends CanvasState {
  setPresentationOrder: (nodeOrder: string[]) => void;
  togglePresentationNodes: (nodeIds: string[]) => void;
  setPresentationBackground: (background: NonNullable<CanvasState['presentationLayout']>['background']) => void;
  setPresentationVisibility: (visibility: number) => void;
  setPresentation: (presentation: NonNullable<CanvasState['presentation']>) => void;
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
  updateEdgesData: (edgeIds: string[], data: Partial<EdgeData>) => void;
  setCanvasMode: (mode: CanvasMode) => void;
  setCurrentTool: (tool: ToolType) => void;
  placeNodeAt: (center: { x: number; y: number }) => string | null;
  cancelPendingPlacement: () => void;
  openArchitectureValidation: () => void;
  setExportModalOpen: (open: boolean) => void;
  setThemePickerOpen: (open: boolean) => void;
  setIsShapeLibraryOpen: (open: boolean) => void;
  setIsArchitectureCatalogOpen: (open: boolean) => void;
  setTemplateModalOpen: (open: boolean) => void;
  setHelpModalOpen: (open: boolean) => void;
  setActiveValidationResult: (result: any | null) => void;
  setPendingCatalogItemId: (id: string | null) => void;
  setPendingNodeType: (type: string | null) => void;
  setPendingNodeTitle: (title: string | null) => void;
  setPendingNodeSemantic: (semantic: NodeSemantic | null) => void;
  toggleMinimap: () => void;
  toggleCommandPalette: () => void;
  setShapeStyle: (style: Partial<ShapeStyle>) => void;
  setPenColor: (color: string) => void;
  setPenWidth: (width: number) => void;
  addFreehandStroke: (stroke: Stroke) => void;
  setFreehandStrokes: (strokes: Stroke[]) => void;
  clearFreehandStrokes: () => void;
  toggleGrid: () => void;
  setZoomLevel: (zoom: number) => void;
  isPanelOpen: boolean;
  setIsPanelOpen: (open: boolean) => void;
  togglePanelOpen: () => void;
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
  customTemplates: Template[];
  addCustomTemplate: (template: Template) => void;
  deleteCustomTemplate: (id: string) => void;
  searchQuery: string;
  searchResults: string[];
  setSearchQuery: (q: string) => void;
  setIsSearchOpen: (open: boolean) => void;
  setGridStyle: (style: 'lines' | 'plain', recordHistory?: boolean) => void;
  setDefaultPathType: (pathType: EdgePathType) => void;
  loadProjectDefaultPathType: (pathType?: EdgePathType) => void;
  resetProjectDefaultPathType: () => void;
  groupSelectedNodes: () => void;
  ungroupSelectedNodes: () => void;
  toggleGroupCollapsed: (groupId: string) => void;
  selectGroupContents: (groupId: string) => void;
  arrangeSelected: (kind: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom' | 'distribute' | 'same-size') => void;
  toasts: ToastMessage[];
  addToast: (message: string, type: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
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
      presentationLayout: { schemaVersion: '1.0', nodeOrder: [], background: { preset: 'white' } },
      isPresenting: false,
      presentationIndex: 0,
      presentation: { schemaVersion: '1.0', steps: [] },
      selectedNodeIds: [],
      selectedEdgeIds: [],
      canvasMode: 'diagram',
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
      gridStyle: 'lines',
      defaultPathType: readPreferredPathType(),
      preferredDefaultPathType: readPreferredPathType(),
      zoomLevel: 1,
      isPanelOpen: false,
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
      searchQuery: '',
      searchResults: [],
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
      customTemplates: JSON.parse(localStorage.getItem('lumio-custom-templates') || '[]'),
      isAppReady: false,
      toasts: [],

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
      setPresentationOrder: (nodeOrder) => {
        get().pushHistory();
        set((state) => ({ presentationLayout: { ...(state.presentationLayout ?? { schemaVersion: '1.0' as const, nodeOrder: [], background: { preset: 'white' as const } }), nodeOrder }, isDirty: true }));
      },
      togglePresentationNodes: (nodeIds) => {
        const current = get().presentationLayout ?? { schemaVersion: '1.0' as const, nodeOrder: [], background: { preset: 'white' as const } };
        const included = nodeIds.every((id) => current.nodeOrder.includes(id));
        const order = included ? current.nodeOrder.filter((id) => !nodeIds.includes(id)) : [...current.nodeOrder, ...nodeIds.filter((id) => !current.nodeOrder.includes(id))];
        get().setPresentationOrder(order);
      },
      setPresentationBackground: (background) => {
        const state = get();
        if (JSON.stringify(state.presentationLayout?.background) === JSON.stringify(background)) return;
        get().pushHistory();
        set({ presentationLayout: { ...(state.presentationLayout ?? { schemaVersion: '1.0', nodeOrder: [] }), background }, isDirty: true });
      },
      setPresentationVisibility: (visibility) => {
        const state = get();
        const backgroundDesignVisibility = Math.max(0, Math.min(100, Math.round(visibility)));
        if ((state.presentationLayout?.backgroundDesignVisibility ?? 20) === backgroundDesignVisibility) return;
        get().pushHistory();
        set({ presentationLayout: { ...(state.presentationLayout ?? { schemaVersion: '1.0', nodeOrder: [], background: { preset: 'white' } }), backgroundDesignVisibility }, isDirty: true });
      },
      setPresentation: (presentation) => { get().pushHistory(); set({ presentation, isDirty: true }); },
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
      setIsPanelOpen: (isPanelOpen) => set({ isPanelOpen }),
      togglePanelOpen: () => set((state) => ({ isPanelOpen: !state.isPanelOpen })),
      setTrackedNodeId: (trackedNodeId) => set({ trackedNodeId }),
      setSelectedNodeIds: (selectedNodeIds) => set({ selectedNodeIds }),
      setSelectedEdgeIds: (selectedEdgeIds) => set({ selectedEdgeIds }),

      pushHistory: () => {
        const { nodes, edges, freehandStrokes, gridStyle, isGridEnabled, defaultPathType, presentationLayout, presentation, past } = get();
        const snapshot: HistorySnapshot = {
          nodes: JSON.parse(JSON.stringify(nodes)),
          edges: JSON.parse(JSON.stringify(edges)),
          freehandStrokes: JSON.parse(JSON.stringify(freehandStrokes)),
          gridStyle,
          isGridEnabled,
          defaultPathType,
          presentationLayout: JSON.parse(JSON.stringify(presentationLayout)),
          presentation: JSON.parse(JSON.stringify(presentation ?? { schemaVersion: '1.0', steps: [] })),
        };
        const newPast = [...past, snapshot].slice(-50);
        set({ past: newPast, future: [] });
      },

      undo: () => {
        const { past, nodes, edges, freehandStrokes, gridStyle, isGridEnabled, defaultPathType, future } = get();
        if (past.length === 0) return;

        const snapshot = past[past.length - 1];
        const currentSnapshot: HistorySnapshot = {
          nodes: JSON.parse(JSON.stringify(nodes)),
          edges: JSON.parse(JSON.stringify(edges)),
          freehandStrokes: JSON.parse(JSON.stringify(freehandStrokes)),
          gridStyle,
          isGridEnabled,
          defaultPathType,
          presentationLayout: JSON.parse(JSON.stringify(get().presentationLayout)),
          presentation: get().presentation,
        };

        set({
          nodes: snapshot.nodes,
          edges: snapshot.edges,
          freehandStrokes: snapshot.freehandStrokes,
          gridStyle: snapshot.gridStyle,
          isGridEnabled: snapshot.isGridEnabled,
          defaultPathType: snapshot.defaultPathType,
          presentationLayout: snapshot.presentationLayout,
          presentation: snapshot.presentation,
          selectedNodeIds: snapshot.nodes.filter((node) => node.selected).map((node) => node.id),
          isPanelOpen: snapshot.nodes.some((node) => node.selected),
          past: past.slice(0, past.length - 1),
          future: [...future, currentSnapshot].slice(-50),
          isDirty: true
        });
      },

      redo: () => {
        const { future, nodes, edges, freehandStrokes, gridStyle, isGridEnabled, defaultPathType, past } = get();
        if (future.length === 0) return;

        const snapshot = future[future.length - 1];
        const currentSnapshot: HistorySnapshot = {
          nodes: JSON.parse(JSON.stringify(nodes)),
          edges: JSON.parse(JSON.stringify(edges)),
          freehandStrokes: JSON.parse(JSON.stringify(freehandStrokes)),
          gridStyle,
          isGridEnabled,
          defaultPathType,
          presentationLayout: JSON.parse(JSON.stringify(get().presentationLayout)),
          presentation: get().presentation,
        };

        set({
          nodes: snapshot.nodes,
          edges: snapshot.edges,
          freehandStrokes: snapshot.freehandStrokes,
          gridStyle: snapshot.gridStyle,
          isGridEnabled: snapshot.isGridEnabled,
          defaultPathType: snapshot.defaultPathType,
          presentationLayout: snapshot.presentationLayout,
          presentation: snapshot.presentation,
          selectedNodeIds: snapshot.nodes.filter((node) => node.selected).map((node) => node.id),
          isPanelOpen: snapshot.nodes.some((node) => node.selected),
          future: future.slice(0, future.length - 1),
          past: [...past, currentSnapshot].slice(-50),
          isDirty: true
        });
      },

      onNodesChange: (changes: NodeChange<Node<NodeData>>[]) => {
        const currentNodes = get().nodes;
        const removedIds = changes.filter((change) => change.type === 'remove').map((change) => change.id);
        if (removedIds.length) get().pushHistory();
        const nextNodes = applyNodeChanges<Node<NodeData>>(changes, currentNodes);

        const isActuallyMutating = changes.some(c => c.type !== 'select');
        const movedNodeIds = new Set(changes.filter((change) => change.type === 'position' || change.type === 'dimensions').map((change) => change.id));

        const normalized = nextNodes.map((node) => {
          const w = (node.width as number) || 0;
          const h = (node.height as number) || 0;

          if (node.type === 'circle' || node.type === 'diamond') {
            const { width, height } = clampNodeDimensions(w || 96, h || 96);
            return {
              ...node,
              width,
              height,
              data: { ...node.data, width, height }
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
          ...(movedNodeIds.size ? { edges: get().edges.map((edge) => movedNodeIds.has(edge.source) || movedNodeIds.has(edge.target) ? { ...edge, data: { ...edge.data, layoutRoute: undefined } } : edge) as Edge<EdgeData>[] } : {}),
          selectedNodeIds,
          isPanelOpen: selectedNodeIds.length > 0,
          ...(removedIds.length ? { presentationLayout: { ...(get().presentationLayout ?? { schemaVersion: '1.0' as const, nodeOrder: [], background: { preset: 'white' as const } }), nodeOrder: (get().presentationLayout?.nodeOrder ?? []).filter((id) => !removedIds.includes(id)) } } : {}),
          ...(isActuallyMutating ? { isDirty: true } : {})
        });
      },

      updateNodeData: (nodeId, data) => {
        get().pushHistory();
        set((state) => ({
          nodes: state.nodes.map((node) =>
            node.id === nodeId
              ? { ...node, ...(typeof data.width === 'number' ? { width: data.width } : {}), ...(typeof data.height === 'number' ? { height: data.height } : {}), data: { ...node.data, ...data } }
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

      updateEdgesData: (edgeIds, data) => {
        const targets = new Set(edgeIds);
        const edges = get().edges;
        if (!edges.some((edge) => targets.has(edge.id))) return;
        get().pushHistory();
        set({ edges: edges.map((edge) => targets.has(edge.id) ? { ...edge, data: { ...(edge.data || {}), ...data } as EdgeData } : edge), isDirty: true });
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
          type: 'lumio',
          data: {
            strokeColor: 'var(--text-muted)',
            strokeWidth: 2,
            strokeStyle: 'solid',
            animated: false,
            lineEnd: 'arrow',
            lineStart: 'none',
            pathType: get().defaultPathType,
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
      setExportModalOpen: (open) => useUiStore.getState().setExportModalOpen(open),
      setThemePickerOpen: (open) => useUiStore.getState().setThemePickerOpen(open),
      setIsShapeLibraryOpen: (open) => useUiStore.getState().setIsShapeLibraryOpen(open),
      setIsArchitectureCatalogOpen: (open) => useUiStore.getState().setIsArchitectureCatalogOpen(open),
      setTemplateModalOpen: (open) => useUiStore.getState().setTemplateModalOpen(open),
      setHelpModalOpen: (open) => useUiStore.getState().setHelpModalOpen(open),
      setActiveValidationResult: (result) => useUiStore.getState().setActiveValidationResult(result),
      setPendingCatalogItemId: (id) => useUiStore.getState().setPendingCatalogItemId(id),
      setPendingNodeType: (type) => useUiStore.getState().setPendingNodeType(type),
      setPendingNodeTitle: (title) => useUiStore.getState().setPendingNodeTitle(title),
      setPendingNodeSemantic: (semantic) => useUiStore.getState().setPendingNodeSemantic(semantic),
      toggleMinimap: () => useUiStore.getState().toggleMinimap(),
      toggleCommandPalette: () => useUiStore.getState().toggleCommandPalette(),
      setIsSearchOpen: (open) => useUiStore.getState().setIsSearchOpen(open),

      setCurrentTool: (currentTool) => {
        const canvasMode = (currentTool === 'draw' || currentTool === 'eraser') ? 'freehand' : 'diagram';
        useUiStore.getState().setCurrentTool(currentTool);
        if (currentTool !== 'place' && currentTool !== 'basic-shape') useUiStore.setState({ pendingNodeType: null, pendingNodeTitle: null, pendingNodeSemantic: null, pendingCatalogItemId: null });
        set({ canvasMode });
      },

      placeNodeAt: (center) => {
        const state = get();
        const ui = useUiStore.getState();
        const tool = ui.currentTool;
        const catalogItem = ui.pendingCatalogItemId ? catalogRegistry.getItem(ui.pendingCatalogItemId) : null;
        const type = getNodeTypeForTool(tool);
        if (!type) return null;
        const isLibraryIcon = type === 'universal' && !catalogItem && Boolean(ui.pendingNodeType);
        const title = catalogItem?.displayName || ui.pendingNodeTitle || 'New Node';
        const isActor = type === 'basic-shape' && ui.pendingNodeType === 'actor';
        const labelWidth = title.length > 26 ? 200 : title.length > 15 ? 168 : 136;
        const width = type === 'circle' ? 96 : type === 'diamond' ? 180 : type === 'card' ? 280 : type === 'basic-shape' ? (isActor ? 120 : 160) : isLibraryIcon ? 120 : type === 'universal' ? labelWidth : type === 'text' ? 120 : 180;
        const height = type === 'circle' ? 96 : type === 'diamond' ? 180 : type === 'card' ? 160 : type === 'basic-shape' ? (isActor ? 160 : title.length > 26 ? 120 : 104) : isLibraryIcon ? 84 : type === 'universal' ? 112 : type === 'text' ? 32 : 100;
        const id = `node_${Date.now()}_${state.nodes.length}`;
        const defaultTitles: Record<string, string> = { rect: 'Rectangle', circle: 'Circle', diamond: 'Decision', text: 'Text', card: 'Card' };
        const data: NodeData = {
          title: catalogItem?.displayName || ui.pendingNodeTitle || defaultTitles[type] || 'New Node',
          description: catalogItem?.description || '',
          parameters: [], width, height,
          fill: type === 'text' ? 'transparent' : 'var(--surface-raised)',
          ...(type === 'universal' || type === 'basic-shape' ? { shapeType: catalogItem?.icon || ui.pendingNodeType || 'Box' } : {}),
          ...(isLibraryIcon ? { showFrame: false, shapeLibraryIcon: true } : {}),
          ...(catalogItem ? { catalogId: catalogItem.id } : {}),
          semantic: catalogItem?.defaultSemantic || ui.pendingNodeSemantic || { category: 'generic', metadata: {} },
        };
        const node: Node<NodeData> = {
          id, type, position: { x: center.x - width / 2, y: center.y - height / 2 }, width, height, selected: true, data,
        };
        get().pushHistory();
        set({
          nodes: [...state.nodes.map((existing) => ({ ...existing, selected: false })), node],
          selectedNodeIds: [id], selectedEdgeIds: [], isPanelOpen: true,
          canvasMode: 'diagram',
          isDirty: true,
        });
        useUiStore.setState({ currentTool: 'select', pendingNodeType: null, pendingNodeTitle: null, pendingNodeSemantic: null, pendingCatalogItemId: null });
        return id;
      },
      cancelPendingPlacement: () => {
        set({ canvasMode: 'diagram' });
        useUiStore.setState({ currentTool: 'select', pendingNodeType: null, pendingNodeTitle: null, pendingNodeSemantic: null, pendingCatalogItemId: null });
      },
      openArchitectureValidation: () => useUiStore.getState().setArchitectureValidationModalOpen(!useUiStore.getState().isArchitectureValidationModalOpen),

      deleteSelectedNodes: () => {
        get().pushHistory();
        const { nodes, selectedNodeIds, edges, selectedEdgeIds } = get();
        const deletedIds = new Set(selectedNodeIds);
        const pending = [...selectedNodeIds];
        while (pending.length) {
          const parentId = pending.pop()!;
          for (const child of nodes) if (child.parentId === parentId && !deletedIds.has(child.id)) { deletedIds.add(child.id); pending.push(child.id); }
        }
        set({
          nodes: nodes.filter((node) => !deletedIds.has(node.id)),
          edges: edges.filter((edge) =>
            !selectedEdgeIds.includes(edge.id) &&
            !deletedIds.has(edge.source) &&
            !deletedIds.has(edge.target)
          ),
          presentationLayout: { ...(get().presentationLayout ?? { schemaVersion: '1.0' as const, nodeOrder: [], background: { preset: 'white' as const } }), nodeOrder: (get().presentationLayout?.nodeOrder ?? []).filter((id) => !deletedIds.has(id)) },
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
          clipboard: JSON.parse(JSON.stringify(copyGroupSelection(nodes, edges, selectedNodeIds)))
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
          const { position: _position, ...nodeWithoutPosition } = node;
          void _position;
          return {
            ...nodeWithoutPosition,
            id: newId,
            ...(node.parentId ? { parentId: idMap[node.parentId] ?? node.parentId } : {}),
            position: node.parentId ? node.position : { x: node.position.x + 20, y: node.position.y + 20 },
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
            ...(node.parentId ? { parentId: idMap[node.parentId] ?? node.parentId } : {}),
            position: node.parentId ? node.position : { x: node.position.x + 20, y: node.position.y + 20 },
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

      toggleGrid: () => {
        get().pushHistory();
        set((state) => ({ isGridEnabled: !state.isGridEnabled }));
      },

      setZoomLevel: (zoomLevel) => set({ zoomLevel }),


      setSearchQuery: (searchQuery) => {
        const { nodes } = get();
        const results = searchQuery
          ? nodes
              .filter((n) => n.data?.title?.toLowerCase().includes(searchQuery.toLowerCase()))
              .map((n) => n.id)
          : [];
        set({ searchQuery, searchResults: results });
      },


      setGridStyle: (gridStyle, recordHistory = true) => {
        const state = get();
        const isGridEnabled = gridStyle === 'lines';
        if (state.gridStyle === gridStyle && state.isGridEnabled === isGridEnabled) return;
        if (recordHistory) get().pushHistory();
        set({ gridStyle, isGridEnabled });
      },

      setDefaultPathType: (defaultPathType) => {
        const { edges, defaultPathType: current, preferredDefaultPathType } = get();
        if (current === defaultPathType) {
          if (preferredDefaultPathType !== defaultPathType) {
            localStorage.setItem('lumio-default-path-type', defaultPathType);
            set({ preferredDefaultPathType: defaultPathType });
          }
          return;
        }
        get().pushHistory();
        const updatedEdges = edges.map((edge) => edge.data?.pathType === 'default'
          ? { ...edge, data: { ...edge.data, pathType: defaultPathType } as EdgeData }
          : edge);
        localStorage.setItem('lumio-default-path-type', defaultPathType);
        set({ defaultPathType, preferredDefaultPathType: defaultPathType, edges: updatedEdges, isDirty: true });
      },
      loadProjectDefaultPathType: (pathType) => {
        const safe = pathType === 'bezier' || pathType === 'smoothstep' || pathType === 'step' || pathType === 'straight' ? pathType : 'default';
        set({ defaultPathType: safe });
      },
      resetProjectDefaultPathType: () => {
        const preferred = get().preferredDefaultPathType;
        const edges = get().edges.map((edge) => edge.data?.pathType === 'default'
          ? { ...edge, data: { ...edge.data, pathType: preferred } as EdgeData }
          : edge);
        set({ defaultPathType: preferred, edges, isDirty: false });
      },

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
      setIsAppReady: (isAppReady) => set({ isAppReady }),
      setExpandedNodeId: (expandedNodeId) => set({ expandedNodeId }),
      toggleAnimations: () => set((state) => ({ animationsEnabled: !state.animationsEnabled })),
      setPulsingNodeId: (pulsingNodeId) => set({ pulsingNodeId }),
      groupSelectedNodes: () => {
        const { nodes, selectedNodeIds } = get();
        const grouped = groupNodes(nodes, selectedNodeIds);
        if (!grouped) return;
        get().pushHistory();
        const id = grouped.find((node) => node.type === 'group' && !nodes.some((old) => old.id === node.id))?.id;
        set({ nodes: grouped, selectedNodeIds: id ? [id] : [], selectedEdgeIds: [], isPanelOpen: true, isDirty: true });
      },
      ungroupSelectedNodes: () => {
        const { nodes, selectedNodeIds } = get();
        const groups = selectedNodeIds.filter((id) => nodes.some((node) => node.id === id && node.type === 'group'));
        if (!groups.length) return;
        get().pushHistory();
        set({ nodes: ungroupNodes(nodes, groups), selectedNodeIds: [], isDirty: true });
      },
      toggleGroupCollapsed: (groupId) => {
        const { nodes } = get();
        get().pushHistory();
        set({ nodes: nodes.map((node) => {
          if (node.id !== groupId) return node;
          const collapsing = !node.data.collapsed;
          return {
            ...node,
            width: collapsing ? 180 : (node.data.expandedWidth ?? node.width),
            height: collapsing ? 48 : (node.data.expandedHeight ?? node.height),
            data: { ...node.data, collapsed: collapsing, ...(collapsing ? { expandedWidth: node.width ?? 280, expandedHeight: node.height ?? 180 } : {}) },
          };
        }), isDirty: true });
      },
      selectGroupContents: (groupId) => {
        const { nodes } = get();
        const ids = descendantIds(nodes, groupId);
        set({ nodes: nodes.map((node) => ({ ...node, selected: ids.includes(node.id) })), selectedNodeIds: ids, selectedEdgeIds: [], isPanelOpen: ids.length > 0 });
      },
      arrangeSelected: (kind) => {
        const { nodes, selectedNodeIds } = get();
        const selected = nodes.filter((node) => selectedNodeIds.includes(node.id));
        if (selected.length < 2) return;
        get().pushHistory();
        const bounds = selected.map((node) => ({ node, p: absolutePosition(node, nodes), s: { w: node.width ?? (typeof node.data.width === 'number' ? node.data.width : 120), h: node.height ?? (typeof node.data.height === 'number' ? node.data.height : 72) } }));
        const left = Math.min(...bounds.map((item) => item.p.x));
        const right = Math.max(...bounds.map((item) => item.p.x + item.s.w));
        const top = Math.min(...bounds.map((item) => item.p.y));
        const bottom = Math.max(...bounds.map((item) => item.p.y + item.s.h));
        const sorted = [...bounds].sort((a, b) => kind === 'distribute' ? a.p.x - b.p.x : 0);
        const updates = new Map<string, { p?: { x: number; y: number }; w?: number; h?: number }>();
        bounds.forEach(({ node, p, s }, index) => {
          const next = { ...p };
          if (kind === 'left') next.x = left;
          if (kind === 'center') next.x = (left + right - s.w) / 2;
          if (kind === 'right') next.x = right - s.w;
          if (kind === 'top') next.y = top;
          if (kind === 'middle') next.y = (top + bottom - s.h) / 2;
          if (kind === 'bottom') next.y = bottom - s.h;
          if (kind === 'same-size') { updates.set(node.id, { w: bounds[0].s.w, h: bounds[0].s.h }); }
          if (kind === 'distribute' && sorted.length > 2) {
            const order = sorted.findIndex((item) => item.node.id === node.id);
            if (order > 0 && order < sorted.length - 1) {
              const gap = (right - left - sorted.reduce((sum, item) => sum + item.s.w, 0)) / (sorted.length - 1);
              next.x = left + sorted.slice(0, order).reduce((sum, item) => sum + item.s.w + gap, 0);
            }
          }
          if (kind !== 'same-size') updates.set(node.id, { p: next });
        });
        set({ nodes: nodes.map((node) => {
          const update = updates.get(node.id);
          if (!update) return node;
          const parentPosition = node.parentId ? absolutePosition(nodes.find((candidate) => candidate.id === node.parentId)!, nodes) : { x: 0, y: 0 };
          return { ...node, position: update.p ? { x: update.p.x - parentPosition.x, y: update.p.y - parentPosition.y } : node.position, ...(update.w ? { width: update.w, height: update.h, data: { ...node.data, width: update.w, height: update.h } } : {}) };
        }), isDirty: true });
      },
    }),
    {
      name: 'lumio-canvas-storage',
      partialize: (state) => ({
        recentProjects: state.recentProjects,
        customTemplates: state.customTemplates,
        currentTheme: state.currentTheme,
        preferredDefaultPathType: state.preferredDefaultPathType,
      }),
    }
  )
);

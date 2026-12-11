import React, { useState, useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  MarkerType,
  Connection,
  SelectionMode,
  useViewport,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useCanvasStore } from '../../store/canvasStore';
import { useUiStore } from '../../store/uiStore';
import { RectNode } from '../nodes/RectNode';
import { CircleNode } from '../nodes/CircleNode';
import { DiamondNode } from '../nodes/DiamondNode';
import { TextNode } from '../nodes/TextNode';
import { CardNode } from '../nodes/CardNode';
import { GroupNode } from '../nodes/GroupNode';
import { UniversalNode } from '../nodes/UniversalNode';
import { BasicShapeNode } from '../nodes/BasicShapeNode';
import { CustomEdge } from './CustomEdge';
import ContextMenu from './ContextMenu';
import { useCanvasEvents } from '../../hooks/useCanvasEvents';
import { useDiagramCanvasState } from './useDiagramCanvasState';
import './diagramCanvas.css';
import { absolutePosition, collapsedAncestorId, descendantIds } from '../../domains/architecture/groups';
import { getPresentationBackground, getPresentationNodeText } from '../presentation/FlowPresentation';
import { getPresentationOpacity } from '../presentation/presentationState';

const SelectionToolbar: React.FC<{ nodes: any[]; selectedIds: string[] }> = ({ nodes, selectedIds }) => {
  const viewport = useViewport();
  const { groupSelectedNodes, ungroupSelectedNodes, arrangeSelected, deleteSelectedNodes } = useCanvasStore();
  const selected = nodes.filter((node) => selectedIds.includes(node.id));
  if (selected.length < 2) return null;
  const bounds = selected.map((node) => ({ p: absolutePosition(node, nodes), w: node.width ?? node.data.width ?? 120 }));
  const left = (Math.min(...bounds.map((item) => item.p.x)) + Math.max(...bounds.map((item) => item.p.x + item.w))) / 2;
  const top = Math.min(...selected.map((node) => absolutePosition(node, nodes).y));
  const buttonClass = 'rounded-[var(--borderRadius-sm)] border border-[var(--border-control)] bg-[var(--surface-panel)] px-2 py-1 text-[10px] text-[var(--text-primary)] shadow-[var(--elevation-2)] hover:bg-[var(--surface-raised)]';
  return <div className="absolute z-40 flex -translate-x-1/2 -translate-y-full gap-1" style={{ left: left * viewport.zoom + viewport.x, top: top * viewport.zoom + viewport.y - 10 }}>
    <button className={buttonClass} onClick={groupSelectedNodes} title="Group (Ctrl+G)">Group</button>
    <div className="flex gap-0.5">{(['left', 'center', 'right', 'top', 'middle', 'bottom'] as const).map((kind) => <button key={kind} className={buttonClass} onClick={() => arrangeSelected(kind)} title={`Align ${kind}`}>{kind === 'center' ? 'Centre' : kind === 'middle' ? 'Middle' : kind[0].toUpperCase() + kind.slice(1)}</button>)}</div>
    <button className={buttonClass} onClick={() => arrangeSelected('distribute')}>Distribute</button>
    <button className={buttonClass} onClick={() => arrangeSelected('same-size')}>Same size</button>
    <button className={buttonClass} onClick={deleteSelectedNodes}>Delete</button>
    {selected.some((node) => node.type === 'group') && <button className={buttonClass} onClick={ungroupSelectedNodes} title="Ungroup (Ctrl+Shift+G)">Ungroup</button>}
  </div>;
};

const nodeTypes = {
  rect: RectNode,
  circle: CircleNode,
  diamond: DiamondNode,
  text: TextNode,
  card: CardNode,
  group: GroupNode,
  universal: UniversalNode,
  'basic-shape': BasicShapeNode,
};

const edgeTypes = { lumio: CustomEdge };

export const DiagramCanvas: React.FC = () => {
  const {
    nodes, edges, onNodesChange, onEdgesChange, onConnect, setNodes,
    canvasMode, setSelectedNodeIds, isGridEnabled, gridStyle, pushHistory,
    setAlignmentGuides, currentTool, isMinimapOpen,
  } = useDiagramCanvasState();
  const presentationLayout = useCanvasStore((state) => state.presentationLayout);
  const isPresenting = useCanvasStore((state) => state.isPresenting === true);
  const presentationIndex = useCanvasStore((state) => state.presentationIndex ?? 0);
  const presentationBackground = presentationLayout?.background;
  const stageLineColor = isPresenting ? getPresentationNodeText(presentationBackground?.preset ?? 'white', presentationBackground?.customColor) : undefined;
  const playbackStep = useCanvasStore((state) => state.playbackStep);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [isMoving, setIsMoving] = useState(false);
  const isLiteMode = nodes.length > 250 || isMoving;

  const styledEdges = useMemo(() => {
    const { activeValidationResult, isArchitectureValidationModalOpen } = useUiStore.getState();
    const validatedIssues = isArchitectureValidationModalOpen && activeValidationResult ? activeValidationResult.issues : [];
    return edges.map((edge) => {
      const issue = validatedIssues.find((i: any) => i.affectedEdgeIds.includes(edge.id));
      let strokeColor = edge.data?.strokeColor || 'var(--text-muted)';
      if (issue) strokeColor = issue.severity === 'critical' ? '#EF4444' : issue.severity === 'error' ? '#F97316' : issue.severity === 'warning' ? '#EAB308' : '#3B82F6';
      const sourceGroup = isPresenting ? undefined : collapsedAncestorId(nodes, edge.source);
      const targetGroup = isPresenting ? undefined : collapsedAncestorId(nodes, edge.target);
      const presentationOpacity = isPresenting ? getPresentationOpacity([edge.source, edge.target], presentationLayout?.nodeOrder ?? [], presentationIndex, presentationLayout?.backgroundDesignVisibility ?? 20) : 1;
      const playbackOpacity = !playbackStep || playbackStep.edgeIds.includes(edge.id) ? 1 : 0.12;
      const stageStroke = stageLineColor || strokeColor;
      return {
        ...edge,
        data: { ...edge.data, ...(playbackStep ? { animationType: playbackStep.edgeIds.includes(edge.id) && !reducedMotion ? 'flow' : 'none', animationSpeed: 'normal' } : {}), presentationOpacity, presentationBackground: isPresenting ? getPresentationBackground(presentationBackground?.preset ?? 'white', presentationBackground?.customColor) : undefined } as NonNullable<typeof edge.data>,
        animated: playbackStep ? false : edge.data?.animated || (issue && ['critical', 'error'].includes(issue.severity)),
        source: sourceGroup || edge.source,
        target: targetGroup || edge.target,
        sourceHandle: sourceGroup ? undefined : edge.sourceHandle,
        targetHandle: targetGroup ? undefined : edge.targetHandle,
        hidden: !!sourceGroup && sourceGroup === targetGroup,
        type: 'lumio',
        style: {
          stroke: stageStroke,
          strokeWidth: issue ? (edge.data?.strokeWidth || 2) + 1 : (edge.data?.strokeWidth || 2),
          opacity: presentationOpacity * playbackOpacity,
          strokeDasharray: playbackStep?.edgeIds.includes(edge.id) && !reducedMotion ? '2 5' : edge.data?.strokeStyle === 'dashed' ? '8 4' : edge.data?.strokeStyle === 'dotted' ? '2 4' : undefined,
          transition: reducedMotion ? 'none' : 'stroke 300ms ease-in-out, stroke-width 300ms ease-in-out, opacity 300ms ease-in-out',
        },
        markerStart: edge.data?.lineStart === 'arrow' || edge.data?.lineStart === 'circle' ? { type: MarkerType.ArrowClosed, color: stageStroke } : undefined,
        markerEnd: edge.data?.lineEnd === 'arrow' || edge.data?.lineEnd === 'circle' ? { type: MarkerType.ArrowClosed, color: stageStroke } : undefined,
      };
    });
  }, [edges, nodes, isPresenting, presentationLayout, presentationIndex, stageLineColor, presentationBackground, playbackStep, reducedMotion]);

  const styledNodes = useMemo(() => {
    const { activeValidationResult, isArchitectureValidationModalOpen } = useUiStore.getState();
    const validatedIssues = isArchitectureValidationModalOpen && activeValidationResult ? activeValidationResult.issues : [];

    return nodes.map((node) => {
      const orderPosition = presentationLayout?.nodeOrder.indexOf(node.id) ?? -1;
      const presentationOpacity = isPresenting ? getPresentationOpacity([node.id], presentationLayout?.nodeOrder ?? [], presentationIndex, presentationLayout?.backgroundDesignVisibility ?? 20) : 1;
      const nodeData = { ...node.data, ...(isPresenting && (node.type === 'text' || node.data.fill === 'transparent') ? { textColor: stageLineColor } : {}), presentationOpacity: isPresenting ? presentationOpacity : undefined, presentationOrderBadge: !isPresenting && orderPosition >= 0 ? orderPosition + 1 : undefined };
      const titleLength = String(node.data.title || '').length;
      const widerStageNode = isPresenting && titleLength > 18 ? Math.max(node.width ?? 0, Math.min(440, titleLength * 8 + 40)) : node.width;
      const style = isPresenting ? { ...node.style, ...(widerStageNode ? { width: widerStageNode } : {}) } : node.style;
      let parentId = node.parentId;
      let hiddenByCollapsedParent = false;
      while (parentId) {
        const parent = nodes.find((candidate) => candidate.id === parentId);
        if (!parent) break;
        if (parent.data.collapsed) hiddenByCollapsedParent = true;
        parentId = parent.parentId;
      }
      const issue = validatedIssues.find((i: any) => i.affectedNodeIds.includes(node.id));
      const presentationStyle = playbackStep ? { opacity: playbackStep.nodeIds.includes(node.id) ? 1 : 0.18, outline: playbackStep.nodeIds.includes(node.id) ? '2px solid var(--accent-primary-default)' : undefined, transition: reducedMotion ? 'none' : 'opacity 300ms ease-in-out, outline 300ms ease-in-out' } : {};
      if (issue) {
        let shadowColor = 'rgba(59, 130, 246, 0.5)';
        if (issue.severity === 'critical') shadowColor = 'rgba(239, 68, 68, 0.6)';
        if (issue.severity === 'error') shadowColor = 'rgba(249, 115, 22, 0.6)';
        if (issue.severity === 'warning') shadowColor = 'rgba(234, 179, 8, 0.5)';

        return {
          ...node,
          data: nodeData,
          ...(!isPresenting && hiddenByCollapsedParent ? { hidden: true } : {}),
          style: {
            ...node.style,
            ...style,
            ...presentationStyle,
            boxShadow: `0 0 0 3px ${shadowColor}, 0 0 20px ${shadowColor}`,
          },
        };
      }
      return { ...node, style: { ...style, ...presentationStyle }, data: nodeData, ...(!isPresenting && hiddenByCollapsedParent ? { hidden: true } : {}) };
    });
  }, [nodes, presentationLayout, isPresenting, presentationIndex, stageLineColor, playbackStep, reducedMotion]);

  const { handleCanvasClick } = useCanvasEvents();

  const [ctxVisible, setCtxVisible] = useState(false);
  const [ctxX, setCtxX] = useState(0);
  const [ctxY, setCtxY] = useState(0);
  const [ctxTargetNodeId, setCtxTargetNodeId] = useState<string | null>(null);

  const closeContextMenu = useCallback(() => {
    setCtxVisible(false);
    setCtxTargetNodeId(null);
  }, []);

  const onNodeContextMenu = useCallback((event: React.MouseEvent, node: any) => {
    event.preventDefault();
    const isSelected = nodes.find(n => n.id === node.id)?.selected;
    if (!isSelected) {
      const updatedNodes = nodes.map((n) => ({
        ...n,
        selected: n.id === node.id,
      }));
      setNodes(updatedNodes);
      setSelectedNodeIds([node.id]);
    }
    setCtxX(event.clientX);
    setCtxY(event.clientY);
    setCtxTargetNodeId(node.id);
    setCtxVisible(true);
  }, [nodes, setNodes, setSelectedNodeIds]);

  const onPaneContextMenu = useCallback((event: any) => {
    event.preventDefault();
    setCtxX(event.clientX);
    setCtxY(event.clientY);
    setCtxTargetNodeId(null);
    setCtxVisible(true);
  }, []);

  const handlePaneClick = useCallback((e: React.MouseEvent) => {
    if (useCanvasStore.getState().isPresenting) { useCanvasStore.setState((state) => ({ presentationIndex: Math.min((state.presentationIndex ?? 0) + 1, Math.max(0, (state.presentationLayout?.nodeOrder.length ?? 1) - 1)) })); return; }
    closeContextMenu();
    const isShapeTool = ['rect', 'circle', 'diamond', 'text', 'card'].includes(currentTool);
    if (isShapeTool || currentTool === 'place' || currentTool === 'basic-shape') {
      handleCanvasClick(e);
    } else if (currentTool === 'select') {
      useCanvasStore.getState().deselectAll();
    }
  }, [currentTool, handleCanvasClick, closeContextMenu]);

  const handleNodeDragStart = useCallback((_event: any, draggedNode: any) => {
    pushHistory();
    if (draggedNode?.parentId) {
      const currentNodes = useCanvasStore.getState().nodes;
      useCanvasStore.getState().setNodes(currentNodes.map((node) => {
        if (node.id !== draggedNode.id) return node;
        const { extent: _extent, ...rest } = node;
        return rest;
      }));
    }
    setIsMoving(true);
  }, [pushHistory]);

  const handleNodeDrag = useCallback((event: any, node: any) => {
    const SNAP_THRESHOLD = 8;
    const currentNodes = useCanvasStore.getState().nodes;
    let guideX: number | undefined;
    let guideY: number | undefined;

    for (const other of currentNodes) {
      if (other.id === node.id) continue;
      if (Math.abs(other.position.x - node.position.x) < SNAP_THRESHOLD) {
        guideX = other.position.x;
      }
      if (Math.abs(other.position.y - node.position.y) < SNAP_THRESHOLD) {
        guideY = other.position.y;
      }
    }
    setAlignmentGuides({ x: guideX, y: guideY });
    const current = currentNodes.find((candidate) => candidate.id === node.id);
    const parent = current?.parentId ? currentNodes.find((candidate) => candidate.id === current.parentId) : undefined;
    if (current && parent?.type === 'group' && node.positionAbsolute) {
      const center = { x: node.positionAbsolute.x + (current.width ?? 120) / 2, y: node.positionAbsolute.y + (current.height ?? 72) / 2 };
      const parentPosition = absolutePosition(parent, currentNodes);
      const inside = center.x >= parentPosition.x && center.x <= parentPosition.x + (parent.width ?? 180) && center.y >= parentPosition.y && center.y <= parentPosition.y + (parent.height ?? 120);
      if (!inside) {
        useCanvasStore.getState().setNodes(currentNodes.map((candidate) => {
          if (candidate.id !== current.id) return candidate;
          const { parentId: _parentId, extent: _extent, ...rest } = candidate;
          return { ...rest, position: node.positionAbsolute };
        }));
      }
    }
  }, [setAlignmentGuides]);

  const handleNodeDragStop = useCallback((_event: any, draggedNode: any) => {
    setIsMoving(false);
    setAlignmentGuides({});
    if (!draggedNode) return;
    const currentNodes = useCanvasStore.getState().nodes;
    const node = currentNodes.find((candidate) => candidate.id === draggedNode.id);
    if (!node) return;
    const position = draggedNode.positionAbsolute ?? absolutePosition(node, currentNodes);
    const center = { x: position.x + (node.width ?? 120) / 2, y: position.y + (node.height ?? 72) / 2 };
    const descendants = new Set(node.type === 'group' ? descendantIds(currentNodes, node.id) : []);
    const containing = currentNodes.filter((candidate) => candidate.type === 'group' && candidate.id !== node.id && !descendants.has(candidate.id) && !candidate.data.collapsed)
      .filter((candidate) => {
        const groupPosition = absolutePosition(candidate, currentNodes);
        return center.x >= groupPosition.x && center.x <= groupPosition.x + (candidate.width ?? 180) && center.y >= groupPosition.y && center.y <= groupPosition.y + (candidate.height ?? 120);
      })
      .sort((a, b) => {
        const depth = (candidate: any) => { let value = 0; let parent = candidate.parentId; while (parent) { value++; parent = currentNodes.find((item) => item.id === parent)?.parentId; } return value; };
        return depth(b) - depth(a);
      })[0];
    const currentParent = node.parentId ? currentNodes.find((candidate) => candidate.id === node.parentId) : undefined;
    const currentParentPos = currentParent ? absolutePosition(currentParent, currentNodes) : { x: 0, y: 0 };
    const currentInside = currentParent && currentParent.type === 'group' && center.x >= currentParentPos.x && center.x <= currentParentPos.x + (currentParent.width ?? 180) && center.y >= currentParentPos.y && center.y <= currentParentPos.y + (currentParent.height ?? 120);
    if (currentInside && containing?.id === currentParent.id) return;
    if (!containing && !node.parentId) return;
    let newParent: (typeof currentNodes)[number] | undefined = containing;
    let depth = 0;
    let ancestorId: string | undefined = newParent?.id;
    while (ancestorId) { depth++; ancestorId = currentNodes.find((candidate) => candidate.id === ancestorId)?.parentId; }
    if (newParent && depth >= 3) newParent = undefined;
    const parentPosition = newParent ? absolutePosition(newParent, currentNodes) : { x: 0, y: 0 };
    useCanvasStore.getState().setNodes(currentNodes.map((candidate) => {
      if (candidate.id !== node.id) return candidate;
      const { parentId: _parentId, extent: _extent, ...rest } = candidate;
      return { ...rest, ...(newParent ? { parentId: newParent.id, extent: 'parent' as const } : {}), position: { x: position.x - parentPosition.x, y: position.y - parentPosition.y } };
    }));
  }, [setAlignmentGuides]);

  return (
    <div className={`w-full h-full relative ${['rect', 'circle', 'diamond', 'text', 'card', 'place', 'basic-shape'].includes(currentTool) ? 'cursor-crosshair' : ''}`} onClick={closeContextMenu}>
      <ReactFlow
        className={['rect', 'circle', 'diamond', 'text', 'card', 'place', 'basic-shape'].includes(currentTool) ? 'diagram-placement-active' : ''}
        nodes={styledNodes}
        edges={styledEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onPaneClick={handlePaneClick}
        onNodeClick={(_event, node) => {
          const state = useCanvasStore.getState();
          if (state.isPresenting) useCanvasStore.setState({ presentationIndex: Math.min((state.presentationIndex ?? 0) + 1, Math.max(0, (state.presentationLayout?.nodeOrder.length ?? 1) - 1)) });
          if (state.playbackStep) useCanvasStore.setState({ playbackDescription: `${node.data.title}${node.data.description ? ` — ${node.data.description}` : ''}` });
        }}
        onEdgeClick={() => {
          const state = useCanvasStore.getState();
          if (state.isPresenting) useCanvasStore.setState({ presentationIndex: Math.min((state.presentationIndex ?? 0) + 1, Math.max(0, (state.presentationLayout?.nodeOrder.length ?? 1) - 1)) });
        }}
        onNodeContextMenu={onNodeContextMenu}
        onPaneContextMenu={onPaneContextMenu}
        onNodeDragStart={handleNodeDragStart}
        onNodeDrag={handleNodeDrag}
        onNodeDragStop={handleNodeDragStop}
        fitView={!isPresenting}
        fitViewOptions={{ maxZoom: 1 }}
        panOnDrag={!isPresenting && !playbackStep && canvasMode === 'diagram' ? [1] : false}
        selectionOnDrag={!isPresenting && !playbackStep && canvasMode === 'diagram'}
        selectionMode={SelectionMode.Partial}
        multiSelectionKeyCode={['Shift', 'Control', 'Meta']}
        elementsSelectable={!isPresenting && !playbackStep && canvasMode === 'diagram'}
        nodesConnectable={!isPresenting && !playbackStep && canvasMode === 'diagram'}
        nodesDraggable={!isPresenting && !playbackStep && canvasMode === 'diagram'}
        zoomOnScroll={!isPresenting && !playbackStep}
        zoomOnPinch={!isPresenting && !playbackStep}
        zoomOnDoubleClick={!isPresenting && !playbackStep}
        minZoom={0.1}
        maxZoom={4}
        snapToGrid={isGridEnabled && gridStyle === 'lines'}
        snapGrid={[24, 24]}
        proOptions={{ hideAttribution: true }}
      >
        {!isPresenting && isGridEnabled && gridStyle === 'lines' && (
          <>
          <Background
            variant={'lines' as any}
            gap={24}
            size={1}
            color="var(--grid-color)"
          />
          <Background variant={'lines' as any} gap={120} size={1.5} color="var(--grid-color-strong)" />
          </>
        )}

        {!isPresenting && isMinimapOpen && (
          <MiniMap
            className="rounded-[var(--borderRadius-lg)] border border-[var(--border-control)] shadow-[var(--elevation-3)] overflow-hidden"
            style={{ backgroundColor: 'var(--surface-panel)' }}
            zoomable
            pannable
          />
        )}
        {!isPresenting && <SelectionToolbar nodes={nodes} selectedIds={useCanvasStore.getState().selectedNodeIds} />}
      </ReactFlow>

      {!isPresenting && <ContextMenu
        visible={ctxVisible}
        x={ctxX}
        y={ctxY}
        targetNodeId={ctxTargetNodeId}
        onClose={closeContextMenu}
      />}
    </div>
  );
};

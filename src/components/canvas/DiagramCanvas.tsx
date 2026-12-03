import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  MarkerType,
  Connection,
  Edge,
  Node,
  useReactFlow
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useCanvasStore } from '../../store/canvasStore';
import { RectNode } from '../nodes/RectNode';
import { CircleNode } from '../nodes/CircleNode';
import { DiamondNode } from '../nodes/DiamondNode';
import { TextNode } from '../nodes/TextNode';
import { CardNode } from '../nodes/CardNode';
import { GroupNode } from '../nodes/GroupNode';
import { UniversalNode } from '../nodes/UniversalNode';
import ContextMenu from './ContextMenu';
import { NodeData, EdgeData } from '../../types';

const nodeTypes = {
  rect: RectNode,
  circle: CircleNode,
  diamond: DiamondNode,
  text: TextNode,
  card: CardNode,
  group: GroupNode,
  universal: UniversalNode,
};

export const DiagramCanvas: React.FC = () => {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    setNodes,
    setCurrentTool,
    currentTool,
    canvasMode,
    selectedNodeIds,
    setSelectedNodeIds,
    isGridEnabled,
    gridStyle,
    zoomLevel,
    setZoomLevel,
    currentTheme,
    pushHistory,
    setTrackedNodeId,
    setAlignmentGuides,
    isMinimapOpen,
    expandedNodeId,
    setExpandedNodeId,
  } = useCanvasStore();

  const isDark = currentTheme === 'dark';
  const [isMoving, setIsMoving] = useState(false);
  const isLiteMode = nodes.length > 250 || isMoving;

  const styledEdges = useMemo(() => {
    const { activeValidationResult, isArchitectureValidationModalOpen } = useCanvasStore.getState();
    const validatedIssues = isArchitectureValidationModalOpen && activeValidationResult ? activeValidationResult.issues : [];

    return edges.map((edge) => {
      const issue = validatedIssues.find((i: any) => i.affectedEdgeIds.includes(edge.id));
      let strokeColor = edge.data?.strokeColor || 'var(--text-muted)';
      if (issue) {
        if (issue.severity === 'critical') strokeColor = '#EF4444';
        else if (issue.severity === 'error') strokeColor = '#F97316';
        else if (issue.severity === 'warning') strokeColor = '#EAB308';
        else strokeColor = '#3B82F6';
      }

      return {
        ...edge,
        type: edge.data?.pathType === 'default' ? undefined : edge.data?.pathType,
        style: {
          stroke: strokeColor,
          strokeWidth: issue ? (edge.data?.strokeWidth || 2) + 1 : (edge.data?.strokeWidth || 2),
          strokeDasharray:
            edge.data?.strokeStyle === 'dashed' ? '8 4' :
            edge.data?.strokeStyle === 'dotted' ? '2 4' :
            undefined,
          opacity: 1,
          transition: 'stroke 300ms ease-in-out, stroke-width 300ms ease-in-out',
        },
        markerStart: edge.data?.lineStart === 'arrow' ? { type: MarkerType.ArrowClosed, color: strokeColor } :
                    edge.data?.lineStart === 'circle' ? { type: MarkerType.ArrowClosed, color: strokeColor } : undefined,
        markerEnd: edge.data?.lineEnd === 'arrow' ? { type: MarkerType.ArrowClosed, color: strokeColor } :
                  edge.data?.lineEnd === 'circle' ? { type: MarkerType.ArrowClosed, color: strokeColor } : undefined,
        animated: edge.data?.animated || (issue && ['critical', 'error'].includes(issue.severity)),
      };
    });
  }, [edges]);

  const styledNodes = useMemo(() => {
    const { activeValidationResult, isArchitectureValidationModalOpen } = useCanvasStore.getState();
    const validatedIssues = isArchitectureValidationModalOpen && activeValidationResult ? activeValidationResult.issues : [];

    if (validatedIssues.length === 0) return nodes;
    return nodes.map((node) => {
      const issue = validatedIssues.find((i: any) => i.affectedNodeIds.includes(node.id));
      if (issue) {
        let shadowColor = 'rgba(59, 130, 246, 0.5)';
        if (issue.severity === 'critical') shadowColor = 'rgba(239, 68, 68, 0.6)';
        if (issue.severity === 'error') shadowColor = 'rgba(249, 115, 22, 0.6)';
        if (issue.severity === 'warning') shadowColor = 'rgba(234, 179, 8, 0.5)';

        return {
          ...node,
          style: {
            ...node.style,
            boxShadow: `0 0 0 3px ${shadowColor}, 0 0 20px ${shadowColor}`,
          },
        };
      }
      return node;
    });
  }, [nodes]);

  const { screenToFlowPosition } = useReactFlow();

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
    closeContextMenu();
    if (currentTool === 'place') {
      const { pendingNodeType, pendingNodeTitle, pendingNodeSemantic } = useCanvasStore.getState();
      if (pendingNodeType) {
        pushHistory();
        const pos = screenToFlowPosition({ x: e.clientX, y: e.clientY });
        const newNode: Node<NodeData> = {
          id: `node_${Date.now()}`,
          type: pendingNodeType,
          position: pos,
          data: {
            title: pendingNodeTitle || 'New Node',
            description: '',
            parameters: [],
            semantic: pendingNodeSemantic || { category: 'generic', metadata: {} }
          }
        };
        setNodes([...nodes, newNode]);
        setCurrentTool('select');
        useCanvasStore.getState().setPendingNodeType(null);
      }
    }
  }, [currentTool, nodes, pushHistory, screenToFlowPosition, setNodes, setCurrentTool, closeContextMenu]);

  const handleNodeDragStart = useCallback(() => {
    setIsMoving(true);
  }, []);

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
  }, [setAlignmentGuides]);

  const handleNodeDragStop = useCallback(() => {
    setIsMoving(false);
    setAlignmentGuides({});
    pushHistory();
  }, [pushHistory, setAlignmentGuides]);

  return (
    <div className="w-full h-full relative" onClick={closeContextMenu}>
      <ReactFlow
        nodes={styledNodes}
        edges={styledEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        onPaneClick={handlePaneClick}
        onNodeContextMenu={onNodeContextMenu}
        onPaneContextMenu={onPaneContextMenu}
        onNodeDragStart={handleNodeDragStart}
        onNodeDrag={handleNodeDrag}
        onNodeDragStop={handleNodeDragStop}
        fitView
        panOnDrag={canvasMode === 'diagram'}
        selectionOnDrag={canvasMode === 'diagram'}
        elementsSelectable={canvasMode === 'diagram'}
        nodesConnectable={canvasMode === 'diagram'}
        nodesDraggable={canvasMode === 'diagram'}
        zoomOnScroll={true}
        zoomOnPinch={true}
        minZoom={0.1}
        maxZoom={4}
        proOptions={{ hideAttribution: true }}
      >
        {isGridEnabled && (
          <Background
            variant={gridStyle === 'lines' ? ('lines' as any) : ('dots' as any)}
            gap={24}
            size={gridStyle === 'lines' ? 1 : 2}
            color={isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)'}
          />
        )}

        {isMinimapOpen && (
          <MiniMap
            className="rounded-[var(--borderRadius-lg)] border border-[var(--border-default)] shadow-[var(--elevation-3)] overflow-hidden"
            style={{ backgroundColor: isDark ? '#0D0F12' : '#F8FAFC' }}
            zoomable
            pannable
          />
        )}
      </ReactFlow>

      <ContextMenu
        visible={ctxVisible}
        x={ctxX}
        y={ctxY}
        targetNodeId={ctxTargetNodeId}
        onClose={closeContextMenu}
      />
    </div>
  );
};

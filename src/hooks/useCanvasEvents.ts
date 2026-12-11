import React, { useCallback } from 'react';
import { useCanvasStore } from '../store/canvasStore';
import { useUiStore } from '../store/uiStore';
import { useReactFlow } from '@xyflow/react';

export const useCanvasEvents = () => {
  const placeNodeAt = useCanvasStore((s) => s.placeNodeAt);
  const currentTool = useUiStore((s) => s.currentTool);
  const { screenToFlowPosition } = useReactFlow();

  const handleCanvasClick = useCallback((event: React.MouseEvent) => {
    if (!['rect', 'circle', 'diamond', 'text', 'card', 'place', 'basic-shape'].includes(currentTool)) return;
    const center = screenToFlowPosition({ x: event.clientX, y: event.clientY });
    placeNodeAt(center);
  }, [currentTool, placeNodeAt, screenToFlowPosition]);

  return { handleCanvasClick };
};

import React, { useCallback } from 'react';
import { useCanvasStore } from '../store/canvasStore';
import { useReactFlow } from '@xyflow/react';

export const useCanvasEvents = () => {
  const { currentTool, placeNodeAt } = useCanvasStore();
  const { screenToFlowPosition } = useReactFlow();

  const handleCanvasClick = useCallback((event: React.MouseEvent) => {
    if (!['rect', 'circle', 'diamond', 'text', 'card', 'place'].includes(currentTool)) return;
    const center = screenToFlowPosition({ x: event.clientX, y: event.clientY });
    placeNodeAt(center);
  }, [currentTool, placeNodeAt, screenToFlowPosition]);

  return { handleCanvasClick };
};

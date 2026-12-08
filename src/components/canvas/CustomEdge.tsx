import React from 'react';
import { EdgeLabelRenderer, EdgeProps, getBezierPath, getSmoothStepPath, getStraightPath } from '@xyflow/react';
import { useTrackedRelations } from '../../hooks/useTrackedRelations';
import { EdgeData } from '../../types';
import { useCanvasStore } from '../../store/canvasStore';

export const CustomEdge: React.FC<EdgeProps> = ({
  id,
  source: _source,
  target: _target,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  markerStart,
  label,
  labelStyle,
  data = {},
  selected,
}) => {
  const pulsingNodeId = useCanvasStore((state) => state.pulsingNodeId);
  const defaultPathType = useCanvasStore((state) => state.defaultPathType);
  const edgeData = data as EdgeData;
  const storedPathType = edgeData?.pathType || 'default';
  const pathType = storedPathType === 'default' ? defaultPathType : storedPathType;

  let edgePath = '';
  let labelX = (sourceX + targetX) / 2;
  let labelY = (sourceY + targetY) / 2;
  const pathParams = {
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  };

  if (pathType === 'straight') {
    [edgePath, labelX, labelY] = getStraightPath(pathParams);
  } else if (pathType === 'smoothstep' || pathType === 'step') {
    [edgePath, labelX, labelY] = getSmoothStepPath({ ...pathParams, offset: 24, borderRadius: pathType === 'smoothstep' ? 8 : 0 });
  } else {
    [edgePath, labelX, labelY] = getBezierPath(pathParams);
  }

  const { glowEdgeIds, edgeColourMap } = useTrackedRelations();
  const isTrackedGlowing = glowEdgeIds.includes(id);
  const glowColor = edgeColourMap[id] || 'var(--accent-primary-default)';

  const strokeColor: string = (style.stroke as string) || edgeData?.strokeColor || 'var(--text-muted)';
  const strokeWidth: number = (style.strokeWidth as number) || edgeData?.strokeWidth || 2;

  const isPulsing = pulsingNodeId === _source || pulsingNodeId === _target;
  const animationType = isPulsing ? 'signal' : (edgeData?.animationType || 'none');
  const animationSpeed = edgeData?.animationSpeed || 'normal';
  const animationColor = isPulsing ? 'var(--accent-primary-default)' : (edgeData?.animationColor || strokeColor);

  const speedMs = animationSpeed === 'slow' ? 2000 : animationSpeed === 'fast' ? 400 : 1000;

  const dashArray =
    animationType === 'dash-march' ? '8 4' :
    edgeData?.strokeStyle === 'dashed' ? '8 4' :
    edgeData?.strokeStyle === 'dotted' ? '2 4' :
    undefined;

  const pathStyle: React.CSSProperties = {
    ...style,
    animationPlayState: 'var(--animation-state, running)' as any,
  };

  if (animationType === 'dash-march') {
    pathStyle.animation = `marchDash ${speedMs}ms linear infinite`;
    pathStyle.animationPlayState = 'var(--animation-state, running)' as any;
  } else if (animationType === 'pulse') {
    pathStyle.animation = `pulseEdge ${speedMs}ms ease-in-out infinite`;
    pathStyle.animationPlayState = 'var(--animation-state, running)' as any;
  }

  return (
    <>
      {selected && (
        <path
          d={edgePath}
          stroke="var(--accent-secondary-default)"
          strokeWidth={(strokeWidth as number) + 6}
          fill="none"
          style={{ opacity: 0.9, pointerEvents: 'none' }}
        />
      )}
      <path
        d={edgePath}
        stroke="var(--surface-canvas)"
        strokeWidth={(strokeWidth as number) + 3}
        fill="none"
        style={{ pointerEvents: 'none' }}
      />
      {label != null && labelX != null && labelY != null && (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan"
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: 'all',
              color: 'var(--text-primary)',
              background: 'var(--surface-panel)',
              ...labelStyle,
            }}
          >
            {label}
          </div>
        </EdgeLabelRenderer>
      )}
      <path
        id={id}
        style={pathStyle}
        d={edgePath}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeDasharray={dashArray}
        fill="none"
        markerEnd={markerEnd}
        markerStart={markerStart}
        className="react-flow__edge-path"
      />
      {animationType === 'flow' && (
        <>
          <circle r="4" fill={animationColor}>
            <animateMotion
              dur={`${speedMs}ms`}
              repeatCount="indefinite"
              path={edgePath}
              style={{ animationPlayState: 'var(--animation-state, running)' } as any}
            />
          </circle>
          <circle r="4" fill={animationColor} opacity="0.6">
            <animateMotion
              dur={`${speedMs}ms`}
              repeatCount="indefinite"
              begin={`${speedMs * 0.33}ms`}
              path={edgePath}
              style={{ animationPlayState: 'var(--animation-state, running)' } as any}
            />
          </circle>
          <circle r="4" fill={animationColor} opacity="0.3">
            <animateMotion
              dur={`${speedMs}ms`}
              repeatCount="indefinite"
              begin={`${speedMs * 0.66}ms`}
              path={edgePath}
              style={{ animationPlayState: 'var(--animation-state, running)' } as any}
            />
          </circle>
        </>
      )}
      {animationType === 'signal' && (
        <circle r="6" fill={animationColor || 'var(--accent-primary-default)'} filter="url(#signal-glow)">
          <animateMotion
            dur={`${speedMs * 2}ms`}
            repeatCount="indefinite"
            path={edgePath}
            style={{ animationPlayState: 'var(--animation-state, running)' } as any}
          />
        </circle>
      )}
    </>
  );
};

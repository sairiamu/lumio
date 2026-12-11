import React from 'react';
import { Node, NodeProps, NodeResizer } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import { NodeData } from '../../types';
import { useCanvasStore } from '../../store/canvasStore';

const geometry: Record<string, React.ReactNode> = {
  'rounded-rectangle': <rect x="8" y="18" width="184" height="104" rx="18" />,
  triangle: <path d="M100 12 192 126H8Z" />,
  hexagon: <path d="M42 12h116l42 58-42 58H42L0 70Z" />,
  cylinder: <><path d="M12 28c0-12 39-20 88-20s88 8 88 20v84c0 12-39 20-88 20s-88-8-88-20Z" /><path d="M12 28c0 12 39 20 88 20s88-8 88-20M12 70c0 12 39 20 88 20s88-8 88-20" fill="none" /></>,
  parallelogram: <path d="M48 18h144l-40 104H8Z" />,
};

function shapeLabelBounds(shape: string) {
  if (shape === 'triangle') return { left: '18%', right: '18%', top: '54%', bottom: '12%' };
  if (shape === 'hexagon') return { left: '22%', right: '22%', top: '34%', bottom: '30%' };
  if (shape === 'parallelogram') return { left: '23%', right: '15%', top: '34%', bottom: '30%' };
  if (shape === 'cylinder') return { left: '16%', right: '16%', top: '34%', bottom: '30%' };
  if (shape === 'actor') return { left: '10%', right: '10%', top: '70%', bottom: '0%' };
  return { left: '10%', right: '10%', top: '30%', bottom: '30%' };
}

export const BasicShapeNode: React.FC<NodeProps<Node<NodeData>>> = (props) => {
  const data = props.data;
  const shape = String(data.shapeType || 'rounded-rectangle');
  const actor = shape === 'actor';
  const labelBounds = shapeLabelBounds(shape);
  const appearanceFill = data.clayColor || 'var(--surface-raised)';
  const stroke = data.strokeColor || 'var(--border-strong)';

  return (
    <BaseNode
      {...props}
      className="!rounded-none !p-0 overflow-visible"
      style={{ backgroundColor: 'transparent', border: 'none', boxShadow: 'none', padding: 0 }}
    >
      <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 200 140" preserveAspectRatio="none" aria-hidden="true">
        {actor ? (
          <g fill="none" stroke={stroke} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="100" cy="27" r="18" fill={appearanceFill} />
            <path d="M100 46v45m-34-17 34-17 34 17m-34 17-29 43m29-43 29 43" />
          </g>
        ) : (
          <g fill={appearanceFill} stroke={stroke} strokeWidth="4" strokeLinejoin="round">{geometry[shape] || geometry['rounded-rectangle']}</g>
        )}
      </svg>
      <div
        className="absolute flex items-center justify-center overflow-hidden text-center font-sora font-bold leading-tight text-[var(--node-label-color)]"
        style={{ ...labelBounds, display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2, fontSize: 'clamp(9px, 5%, 14px)', overflowWrap: 'anywhere' }}
        title={data.title || 'Untitled'}
      >
        {data.title || 'Untitled'}
      </div>
      <NodeResizer
        isVisible={!!props.selected}
        onResizeStart={() => useCanvasStore.getState().pushHistory()}
        minWidth={actor ? 72 : 88}
        minHeight={actor ? 104 : 64}
        handleStyle={{ width: 10, height: 10, backgroundColor: 'var(--accent-primary-default)', borderRadius: '50%', boxShadow: 'none' }}
        lineStyle={{ borderColor: 'var(--accent-primary-default)', borderWidth: 1, boxShadow: 'none' }}
      />
    </BaseNode>
  );
};

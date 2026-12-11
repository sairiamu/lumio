import React from 'react';
import { NodeProps, NodeResizer, Node } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import { NodeData } from '../../types';
import { useCanvasStore } from '../../store/canvasStore';

export const CircleNode: React.FC<NodeProps<Node<NodeData>>> = (props) => {
  const data = props.data as NodeData;

  const showParams = ((props.width as number) ?? 0) >= 96;

  return (
    <BaseNode
      {...props}
      clayColor={data.clayColor}
      className="rounded-full flex items-center justify-center text-center"
      contentStyle={{
        padding: '8px',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      hideHeader={true}
    >
      <div style={{
        flexShrink: 0,
        fontFamily: "'Sora', sans-serif",
        fontWeight: 700,
        color: 'var(--node-label-color)',
        textAlign: 'center',
        wordBreak: 'break-word',
        overflowWrap: 'break-word',
        lineHeight: 1.2,
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
        width: '100%',
        fontSize: `clamp(9px, ${Math.max(9, Math.min(16, ((props.width as number) || 96) / 8))}px, 16px)`,
      }} title={data.title || 'Untitled'}>
        {data.title || 'Untitled'}
      </div>

      {showParams && data.parameters && data.parameters.length > 0 && (
        <div style={{ flexShrink: 0, overflow: 'hidden', width: '100%', marginTop: '2px' }}>
          {data.parameters.slice(0, 1).map((param, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'center', gap: '4px' }}>
              <span style={{ fontSize: '9px', color: 'var(--node-label-color)', fontFamily: 'Inter' }}>{param.key}:</span>
              <span style={{ fontSize: '9px', color: 'var(--node-label-color)', fontWeight: 500, fontFamily: 'JetBrains Mono' }}>{param.value}</span>
            </div>
          ))}
        </div>
      )}

      {data.description && (
        <div style={{
          overflow: 'hidden',
          fontSize: '9px',
          fontFamily: 'Inter',
          fontWeight: 400,
          color: 'var(--node-label-color)',
        lineHeight: 1.2,
        textOverflow: 'ellipsis',
          display: '-webkit-box',
          WebkitLineClamp: 1,
          WebkitBoxOrient: 'vertical',
          wordBreak: 'break-word',
          width: '100%',
          marginTop: '2px'
        }}>
          {data.description}
        </div>
      )}

      <NodeResizer
        isVisible={!!props.selected}
        onResizeStart={() => useCanvasStore.getState().pushHistory()}
        minWidth={48}
        minHeight={48}
        keepAspectRatio
        handleStyle={{ width: 10, height: 10, backgroundColor: 'var(--accent-primary-default)', borderRadius: '50%', boxShadow: 'none' }}
        lineStyle={{ borderColor: 'var(--accent-primary-default)', borderWidth: 1, boxShadow: 'none' }}
      />
    </BaseNode>
  );
};

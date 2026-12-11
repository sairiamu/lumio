import React from 'react';
import { NodeProps, NodeResizer, Node } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import { NodeData } from '../../types';
import { useCanvasStore } from '../../store/canvasStore';

export const DiamondNode: React.FC<NodeProps<Node<NodeData>>> = (props) => {
  const data = props.data as NodeData;
  const showParams = ((props.width as number) ?? 0) > 140;

  return (
    <BaseNode
      {...props}
      clayColor={data.clayColor}
      className="rotate-45 flex items-center justify-center text-center"
      contentClassName="-rotate-45"
      contentStyle={{
        width: '70%',
        height: '70%',
        margin: 'auto',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
      hideHeader={!showParams}
    >
      {!showParams && (
        <div style={{
          flexShrink: 0,
          fontSize: 'clamp(11px, 4%, 15px)',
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
          textOverflow: 'ellipsis'
        }} title={data.title || 'Untitled'}>
          {data.title || 'Untitled'}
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

import React from 'react';
import { NodeProps, NodeResizer, Node } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import { NodeData } from '../../types';
import { useCanvasStore } from '../../store/canvasStore';

export const RectNode: React.FC<NodeProps<Node<NodeData>>> = (props) => {
  const data = props.data as NodeData;
  return (
    <BaseNode
      {...props}
      clayColor={data.clayColor}
      className="rounded-[var(--borderRadius-lg)] min-w-[180px]"
    >
      <div className="flex flex-col items-center justify-center gap-1 text-center px-2">
        <span className="font-sora font-bold text-[13px] text-[var(--node-label-color)] line-clamp-2 break-words" title={data.title || 'Rectangle'}>{data.title || 'Rectangle'}</span>
        {data.description && <span className="font-inter text-[10px] text-[var(--node-label-color)]">{data.description}</span>}
      </div>
      <NodeResizer
        isVisible={!!props.selected}
        onResizeStart={() => useCanvasStore.getState().pushHistory()}
        minWidth={80}
        minHeight={40}
        handleStyle={{ width: 10, height: 10, backgroundColor: 'var(--accent-primary-default)', borderRadius: '50%', boxShadow: 'none' }}
        lineStyle={{ borderColor: 'var(--accent-primary-default)', borderWidth: 1, boxShadow: 'none' }}
      />
    </BaseNode>
   
  );
};

import React, { useEffect } from 'react';
import { NodeProps, NodeResizer, Node } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import { NodeData } from '../../types';
import { useCanvasStore } from '../../store/canvasStore';

export const TextNode: React.FC<NodeProps<Node<NodeData>>> = (props) => {
  const data = props.data;
  useEffect(() => {
    const titleWidth = (data.title || 'Text').length * (data.fontSize || 14) * 0.62;
    const bodyWidth = (data.description || '').length * Math.max(10, (data.fontSize || 14) - 2) * 0.55;
    const width = Math.max(props.width || 0, 48, Math.ceil(Math.max(titleWidth, bodyWidth) + 20));
    if (props.width && Math.abs(props.width - width) < 2) return;
    const { nodes, setNodes } = useCanvasStore.getState();
    setNodes(nodes.map(node => node.id === props.id ? { ...node, width, data: { ...node.data, width } } : node));
  }, [data.title, data.description, data.fontSize, props.id, props.width]);
  return (
    <BaseNode
      {...props}
      clayColor="transparent"
      className="!rounded-none !p-0"
      style={{ backgroundColor: 'transparent', padding: 0 }}
    >
      <div className="flex flex-col justify-center gap-1 w-full">
        <span className="font-sora" style={{ fontSize: data.fontSize || 14, fontWeight: data.fontWeight || 600, color: data.textColor || 'var(--text-primary)', textAlign: data.textAlign || 'center' }}>{data.title || 'Text'}</span>
        {data.description && <span className="font-inter" style={{ fontSize: Math.max(10, (data.fontSize || 14) - 2), color: data.textColor || 'var(--text-primary)', textAlign: data.textAlign || 'center' }}>{data.description}</span>}
      </div>
      <NodeResizer
        isVisible={!!props.selected}
        onResizeStart={() => useCanvasStore.getState().pushHistory()}
        minWidth={60}
        minHeight={24}
        handleStyle={{ width: 10, height: 10, backgroundColor: 'var(--accent-primary-default)', borderRadius: '50%', boxShadow: 'none' }}
        lineStyle={{ borderColor: 'var(--accent-primary-default)', borderWidth: 1, boxShadow: 'none' }}
      />
    </BaseNode>
    
  );
};

import React from 'react';
import { NodeProps, NodeResizer, Node } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import { NodeData } from '../../types';

export const TextNode: React.FC<NodeProps<Node<NodeData>>> = (props) => {
  return (
    <BaseNode
      {...props}
      clayColor={props.selected ? 'var(--accent-blue-subtle)' : 'transparent'}
      className={`transition-colors rounded-[var(--borderRadius-sm)] hover:bg-[var(--accent-blue-subtle)] ${props.selected ? 'shadow-sm border border-[var(--border-default)]' : '!shadow-none border border-transparent'}`}
      style={{ backgroundColor: props.selected ? 'var(--accent-blue-subtle)' : 'transparent' }}
    >
      <NodeResizer
        isVisible={!!props.selected}
        minWidth={60}
        minHeight={24}
        handleStyle={{ width: 10, height: 10, backgroundColor: 'var(--accent)', borderRadius: '50%', boxShadow: 'none' }}
        lineStyle={{ borderColor: 'var(--accent)', borderWidth: 1, boxShadow: 'none' }}
      />
    </BaseNode>
    
  );
};

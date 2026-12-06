import React from 'react';
import { NodeProps, NodeResizer, Node } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import { NodeData } from '../../types';

export const TextNode: React.FC<NodeProps<Node<NodeData>>> = (props) => {
  return (
    <BaseNode
      {...props}
      clayColor={props.selected ? 'var(--accent-primary-subtle)' : 'transparent'}
      className={`transition-colors rounded-[var(--borderRadius-sm)] hover:bg-[var(--accent-primary-subtle)] ${props.selected ? 'shadow-sm border border-[var(--border-control)]' : '!shadow-none border border-transparent'}`}
      style={{ backgroundColor: props.selected ? 'var(--accent-primary-subtle)' : 'transparent' }}
    >
      <NodeResizer
        isVisible={!!props.selected}
        minWidth={60}
        minHeight={24}
        handleStyle={{ width: 10, height: 10, backgroundColor: 'var(--accent-primary-default)', borderRadius: '50%', boxShadow: 'none' }}
        lineStyle={{ borderColor: 'var(--accent-primary-default)', borderWidth: 1, boxShadow: 'none' }}
      />
    </BaseNode>
    
  );
};

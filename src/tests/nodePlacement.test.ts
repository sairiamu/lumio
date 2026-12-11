import { describe, expect, it } from 'vitest';
import { getNodeTypeForTool } from '../utils/nodePlacement';

describe('tool to node type mapping', () => {
  it.each([
    ['rect', 'rect'],
    ['circle', 'circle'],
    ['diamond', 'diamond'],
    ['text', 'text'],
    ['card', 'card'],
    ['place', 'universal'],
    ['basic-shape', 'basic-shape'],
  ] as const)('%s maps to %s', (tool, expectedType) => {
    expect(getNodeTypeForTool(tool)).toBe(expectedType);
  });

  it.each(['select', 'draw', 'eraser'] as const)('%s cannot create a node directly', (tool) => {
    expect(getNodeTypeForTool(tool)).toBeNull();
  });
});

import type { ToolType } from '../types';

const NODE_TYPE_BY_TOOL: Partial<Record<ToolType, string>> = {
  rect: 'rect',
  circle: 'circle',
  diamond: 'diamond',
  text: 'text',
  card: 'card',
  place: 'universal',
  'basic-shape': 'basic-shape',
};

export function getNodeTypeForTool(tool: ToolType): string | null {
  return NODE_TYPE_BY_TOOL[tool] ?? null;
}

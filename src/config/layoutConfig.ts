/**
 * Centralized layout configuration for the Lumio layout engine utilities.
 * Defines professional defaults to produce readable architecture diagrams
 * with clear visual hierarchy, avoiding magic numbers across the codebase.
 */
export const LAYOUT_CONFIG = {
  nodeSpacing: 90,
  levelSpacing: 160,
  componentSpacing: 120,
  canvasPadding: 0.25,
} as const;

export const LAYOUT_PRESETS = {
  'architecture-flow': {
    direction: 'LR' as const,
    nodeSpacing: 100,
    levelSpacing: 180,
    componentSpacing: 140,
    canvasPadding: 0.25,
  },
  'top-down': {
    direction: 'TB' as const,
    nodeSpacing: 100,
    levelSpacing: 160,
    componentSpacing: 140,
    canvasPadding: 0.25,
  },
  'compact': {
    direction: 'LR' as const,
    nodeSpacing: 60,
    levelSpacing: 100,
    componentSpacing: 80,
    canvasPadding: 0.15,
  }
} as const;

export type LayoutPresetType = keyof typeof LAYOUT_PRESETS;
export type LayoutConfig = typeof LAYOUT_CONFIG;

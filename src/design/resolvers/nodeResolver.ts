export interface ResolvedNodeAppearance {
  fill: string;
  stroke: string;
  labelColor: string;
  framed: boolean;
  categoryTint: string;
  categoryBand: string;
}

export function clampNodeDimensions(width: number, height: number, minimum = 48) {
  return { width: Math.max(minimum, width), height: Math.max(minimum, height) };
}

const CATEGORY_TINTS: Record<string, { tint: string; band: string }> = {
  compute: { tint: 'var(--accent-primary-subtle)', band: 'var(--accent-primary-default)' },
  storage: { tint: 'var(--surface-inset)', band: 'var(--border-strong)' },
  network: { tint: 'var(--accent-secondary-subtle)', band: 'var(--accent-secondary-default)' },
  messaging: { tint: 'var(--accent-primary-subtle)', band: 'var(--accent-primary-active)' },
  security: { tint: 'var(--surface-inset)', band: 'var(--text-primary)' },
  external: { tint: 'var(--accent-secondary-subtle)', band: 'var(--accent-secondary-hover)' },
  generic: { tint: 'var(--surface-raised)', band: 'var(--border-default)' },
};

export function resolveNodeAppearance(data: any, type?: string): ResolvedNodeAppearance {
  const category = data?.category || data?.semantic?.category || 'generic';
  const categoryTokens = CATEGORY_TINTS[category] || CATEGORY_TINTS.generic;

  const isText = type === 'text';
  const isShapeLibraryIcon = type === 'universal' && data?.shapeLibraryIcon === true;
  const framed = isText ? false : isShapeLibraryIcon ? (data?.showFrame === true) : true;
  let fill = data?.clayColor || data?.fill;
  if (!fill || fill === 'transparent' || fill === 'none' || fill.includes('rgba(0,0,0,0)')) {
    if (type === 'text') {
      fill = 'transparent';
    } else {
      fill = categoryTokens.tint;
    }
  }
  if (!framed) fill = 'transparent';

  const labelColor = type === 'card' ? resolveTextColor(fill) : (usesInkOnOrangeFill(fill) ? 'var(--text-ink)' : 'var(--text-primary)');

  return {
    fill,
    stroke: framed ? (data?.strokeColor || 'var(--border-control)') : 'transparent',
    labelColor,
    framed,
    categoryTint: categoryTokens.tint,
    categoryBand: categoryTokens.band,
  };
}

export function resolveTextColor(fill: string): string {
  if (usesInkOnOrangeFill(fill)) return 'var(--text-ink)';
  if (/accent-primary-(default|hover|active)/.test(fill)) return 'var(--text-on-accent)';
  const hex = fill.match(/^#([\da-f]{6})$/i)?.[1];
  if (hex) {
    const channels = [0, 2, 4].map(offset => parseInt(hex.slice(offset, offset + 2), 16) / 255);
    const luminance = channels.map(value => value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
    return luminance > 0.42 ? 'var(--text-ink)' : 'var(--text-on-accent)';
  }
  return 'var(--text-primary)';
}

function usesInkOnOrangeFill(fill: string): boolean {
  if (/accent-secondary-(default|hover|active)/.test(fill)) return true;
  const hex = fill.match(/^#([\da-f]{6})$/i)?.[1];
  if (!hex) return false;

  const channels = [0, 2, 4].map(offset => parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const max = Math.max(...channels);
  const min = Math.min(...channels);
  const delta = max - min;
  if (delta === 0) return false;

  let hue = max === channels[0]
    ? 60 * (((channels[1] - channels[2]) / delta) % 6)
    : max === channels[1]
      ? 60 * ((channels[2] - channels[0]) / delta + 2)
      : 60 * ((channels[0] - channels[1]) / delta + 4);
  if (hue < 0) hue += 360;
  const saturation = max === 0 ? 0 : delta / max;
  return hue >= 15 && hue <= 45 && saturation >= 0.35;
}

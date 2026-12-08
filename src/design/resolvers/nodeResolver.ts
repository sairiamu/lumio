export interface ResolvedNodeAppearance {
  fill: string;
  labelColor: string;
  categoryTint: string;
  categoryBand: string;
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

  let fill = data?.clayColor || data?.fill;
  if (!fill || fill === 'transparent' || fill === 'none' || fill.includes('rgba(0,0,0,0)')) {
    if (type === 'text') {
      fill = 'transparent';
    } else {
      fill = categoryTokens.tint;
    }
  }

  const labelColor = usesInkOnOrangeFill(fill) ? 'var(--text-ink)' : 'var(--text-primary)';

  return {
    fill,
    labelColor,
    categoryTint: categoryTokens.tint,
    categoryBand: categoryTokens.band,
  };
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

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

  let labelColor = 'var(--text-primary)';
  if (fill.includes('yellow') || fill.includes('FEF') || fill.includes('FDE') || fill.includes('FACC') || category === 'network' || category === 'external') {
    labelColor = '#0F172A';
  }

  return {
    fill,
    labelColor,
    categoryTint: categoryTokens.tint,
    categoryBand: categoryTokens.band,
  };
}

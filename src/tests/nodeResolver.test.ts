import { describe, expect, it } from 'vitest';
import { resolveNodeAppearance } from '../design/resolvers/nodeResolver';

describe('resolveNodeAppearance', () => {
  it('uses the category surface and band tokens', () => {
    expect(resolveNodeAppearance({ semantic: { category: 'storage' } })).toMatchObject({
      fill: 'var(--surface-inset)',
      labelColor: 'var(--text-primary)',
      categoryTint: 'var(--surface-inset)',
      categoryBand: 'var(--border-strong)',
    });
  });

  it('uses the generic appearance for unknown categories', () => {
    expect(resolveNodeAppearance({ category: 'unknown' })).toMatchObject({
      fill: 'var(--surface-raised)',
      labelColor: 'var(--text-primary)',
      categoryTint: 'var(--surface-raised)',
      categoryBand: 'var(--border-default)',
    });
  });

  it('uses ink for orange accent fills and primary text elsewhere', () => {
    expect(resolveNodeAppearance({ fill: 'var(--accent-secondary-default)' }).labelColor).toBe('var(--text-ink)');
    expect(resolveNodeAppearance({ fill: 'var(--accent-primary-default)' }).labelColor).toBe('var(--text-primary)');
  });

  it('preserves transparent text nodes', () => {
    expect(resolveNodeAppearance({ fill: 'transparent' }, 'text').fill).toBe('transparent');
  });
});

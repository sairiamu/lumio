import { describe, it, expect } from 'vitest';
import { resolveNodeAppearance } from './nodeResolver';

describe('Node Appearance & Fill Resolver', () => {
  it('resolves default category tint when fill is missing or transparent', () => {
    const res = resolveNodeAppearance({ category: 'compute' }, 'rect');
    expect(res.fill).toBe('var(--accent-primary-subtle)');
  });

  it('never resolves shape/card kinds to transparent', () => {
    const res = resolveNodeAppearance({ fill: 'transparent' }, 'rect');
    expect(res.fill).not.toBe('transparent');
  });

  it('allows text nodes to be transparent by default', () => {
    const res = resolveNodeAppearance({}, 'text');
    expect(res.fill).toBe('transparent');
  });

  it('uses primary labels except on orange fills, which use the ink token', () => {
    const res = resolveNodeAppearance({ category: 'network' }, 'rect');
    expect(res.labelColor).toBe('var(--text-primary)');
    const orange = resolveNodeAppearance({ fill: 'var(--accent-secondary-default)' }, 'rect');
    expect(orange.labelColor).toBe('var(--text-ink)');
    expect(resolveNodeAppearance({ fill: '#F97316' }, 'rect').labelColor).toBe('var(--text-ink)');
  });
});

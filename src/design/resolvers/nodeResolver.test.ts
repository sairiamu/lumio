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

  it('forces dark ink (#0F172A) on light or yellow category tints', () => {
    const res = resolveNodeAppearance({ category: 'network' }, 'rect');
    expect(res.labelColor).toBe('#0F172A');
  });
});

import { describe, it, expect } from 'vitest';
import { clampNodeDimensions, resolveNodeAppearance } from './nodeResolver';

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

  it.each(['rect', 'circle', 'diamond', 'card', 'universal'])('keeps %s framed by default', (type) => {
    expect(resolveNodeAppearance({ catalogId: type === 'universal' ? 'aws-ec2' : undefined }, type).framed).toBe(true);
  });

  it('keeps text and shape library icons frameless unless requested', () => {
    for (const type of ['text', 'universal']) {
      const iconData = type === 'universal' ? { shapeLibraryIcon: true, shapeType: 'Cloud' } : {};
      const appearance = resolveNodeAppearance(iconData, type);
      expect(appearance.fill).toBe('transparent');
      expect(appearance.stroke).toBe('transparent');
      expect(appearance.framed).toBe(false);
    }
    expect(resolveNodeAppearance({ showFrame: true }, 'text').framed).toBe(false);
    expect(resolveNodeAppearance({ shapeLibraryIcon: true, showFrame: true }, 'universal').framed).toBe(true);
  });

  it('clamps circle and diamond dimensions to the minimum size', () => {
    expect(clampNodeDimensions(20, 30)).toEqual({ width: 48, height: 48 });
    expect(clampNodeDimensions(96, 72)).toEqual({ width: 96, height: 72 });
  });

  it('applies chosen card fill and stroke', () => {
    expect(resolveNodeAppearance({ clayColor: '#123456', strokeColor: '#654321' }, 'card')).toMatchObject({ fill: '#123456', stroke: '#654321' });
  });
});

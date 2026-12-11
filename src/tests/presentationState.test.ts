import { describe, expect, it } from 'vitest';
import { getPresentationOpacity } from '../components/presentation/presentationState';

describe('presentation stage visibility', () => {
  it('shows a design with no added nodes at full opacity', () => {
    expect(getPresentationOpacity(['a'], [], 0, 20)).toBe(1);
    expect(getPresentationOpacity(['a', 'b'], [], 0, 20)).toBe(1);
  });

  it('keeps three ordered nodes dim until each reveal and fully reveals their connections', () => {
    const order = ['a', 'b', 'c'];
    expect(getPresentationOpacity(['a'], order, -1, 20)).toBe(0.2);
    expect(getPresentationOpacity(['a', 'b'], order, -1, 20)).toBe(0.2);
    expect(getPresentationOpacity(['a'], order, 0, 20)).toBe(1);
    expect(getPresentationOpacity(['a', 'b'], order, 0, 20)).toBe(0.2);
    expect(getPresentationOpacity(['a', 'b'], order, 1, 20)).toBe(1);
    expect(getPresentationOpacity(['b', 'c'], order, 2, 20)).toBe(1);
  });

  it('clamps visibility to the slider range', () => {
    expect(getPresentationOpacity(['a'], ['a', 'b'], -1, -10)).toBe(0);
    expect(getPresentationOpacity(['a'], ['a', 'b'], -1, 120)).toBe(1);
  });
});

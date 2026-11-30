import { describe, it, expect } from 'vitest';
import React from 'react';
import { Kbd } from './Kbd';
import { Badge } from './Badge';

describe('Design System Primitives Unit Tests', () => {
  it('Kbd component structure', () => {
    const kbdElement = <Kbd>Ctrl+Z</Kbd>;
    expect(kbdElement).toBeDefined();
    expect(kbdElement.props.children).toBe('Ctrl+Z');
  });

  it('Badge component structure', () => {
    const badgeElement = <Badge variant="success">Online</Badge>;
    expect(badgeElement).toBeDefined();
    expect(badgeElement.props.variant).toBe('success');
    expect(badgeElement.props.children).toBe('Online');
  });
});

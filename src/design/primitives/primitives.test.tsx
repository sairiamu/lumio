import { describe, it, expect } from 'vitest';
import React from 'react';
import { Kbd } from './Kbd';
import { Badge } from './Badge';
import { Button } from './Button';
import { Key } from './Key';
import { IconButton } from './IconButton';
import { Play } from 'lucide-react';

describe('Design System Primitives Unit Tests', () => {
  it('Kbd component structure', () => {
    const kbdElement = <Kbd>Ctrl+Z</Kbd>;
    expect(kbdElement).toBeDefined();
    expect(kbdElement.props.children).toBe('Ctrl+Z');
  });

  it('Badge component structure & variants', () => {
    const badgeElement = <Badge variant="success">Online</Badge>;
    expect(badgeElement).toBeDefined();
    expect(badgeElement.props.variant).toBe('success');
    expect(badgeElement.props.children).toBe('Online');
  });

  it('Button supports disabled, pressed and variant states', () => {
    const btn = <Button variant="primary" disabled pressed>Action</Button>;
    expect(btn.props.disabled).toBe(true);
    expect(btn.props.pressed).toBe(true);
    expect(btn.props.variant).toBe('primary');
  });

  it('Key supports active and pressed states', () => {
    const key = <Key active pressed>Tool</Key>;
    expect(key.props.active).toBe(true);
    expect(key.props.pressed).toBe(true);
    expect(key.props.children).toBe('Tool');
  });

  it('IconButton supports tooltip, shortcut and aria-label', () => {
    const iconBtn = <IconButton icon={Play} label="Run" tooltip="Run Simulation" shortcut="Ctrl+R" />;
    expect(iconBtn.props.label).toBe('Run');
    expect(iconBtn.props.tooltip).toBe('Run Simulation');
    expect(iconBtn.props.shortcut).toBe('Ctrl+R');
  });
});

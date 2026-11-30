import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';
import { Badge } from './Badge';
import { Kbd } from './Kbd';
import { Toggle } from './Toggle';

describe('Design System Primitives', () => {
  it('renders Button correctly and handles click', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Click Me</Button>);
    const btn = screen.getByRole('button', { name: /click me/i });
    expect(btn).toBeDefined();
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders Badge with variants', () => {
    render(<Badge variant="success">Active</Badge>);
    const badge = screen.getByText('Active');
    expect(badge).toBeDefined();
  });

  it('renders Kbd shortcut correctly', () => {
    render(<Kbd>Ctrl+S</Kbd>);
    const kbd = screen.getByText('Ctrl+S');
    expect(kbd).toBeDefined();
  });

  it('handles Toggle state changes', () => {
    const onChange = vi.fn();
    render(<Toggle pressed={false} onPressedChange={onChange}>Toggle Me</Toggle>);
    const toggle = screen.getByRole('switch');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(toggle);
    expect(onChange).toHaveBeenCalledWith(true);
  });
});

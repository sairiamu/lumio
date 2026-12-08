import { describe, expect, it } from 'vitest';
import { findCssVariableErrors } from '../../scripts/token-variable-checks.mjs';

describe('token checker CSS variable regression safety', () => {
  it('rejects an undefined variable reference', () => {
    const errors = findCssVariableErrors([
      { path: 'fixture.css', content: '.panel { color: var(--missing); }' },
    ]);

    expect(errors).toContainEqual({ type: 'undefined', path: 'fixture.css', line: 1, variable: 'missing' });
  });

  it('rejects a self-referencing custom property', () => {
    const errors = findCssVariableErrors([
      { path: 'fixture.css', content: ':root { --text-primary: var(--text-primary); }' },
    ]);

    expect(errors).toContainEqual({ type: 'self-reference', path: 'fixture.css', line: 1, variable: 'text-primary' });
  });

  it('accepts declared variables and ignores comments', () => {
    const errors = findCssVariableErrors([
      { path: 'tokens.css', content: ':root { --panel: white; } /* var(--not-defined) */' },
      { path: 'panel.css', content: '.panel { color: var(--panel); }' },
    ]);

    expect(errors).toEqual([]);
  });
});

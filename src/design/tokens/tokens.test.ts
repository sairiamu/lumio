import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('Design Token Layer & Material v2 Verification', () => {
  const primitive = JSON.parse(fs.readFileSync(path.resolve('src/design/tokens/primitive.json'), 'utf8'));
  const semantic = JSON.parse(fs.readFileSync(path.resolve('src/design/tokens/semantic.json'), 'utf8'));
  const material = JSON.parse(fs.readFileSync(path.resolve('src/design/tokens/material.json'), 'utf8'));

  it('contains the tiny-radius scale (xs: 2px, sm: 3px, md: 4px, lg: 5px, xl: 6px, pill: 9999px)', () => {
    const radius = primitive.borderRadius;
    expect(radius.xs.$value).toBe('2px');
    expect(radius.sm.$value).toBe('3px');
    expect(radius.md.$value).toBe('4px');
    expect(radius.lg.$value).toBe('5px');
    expect(radius.xl.$value).toBe('6px');
    expect(radius.pill.$value).toBe('9999px');
    expect(radius).not.toHaveProperty('full');
    expect(radius).not.toHaveProperty('none');
  });

  it('enforces solidity alpha = 1 on semantic tokens unless allowAlpha', () => {
    function validateSolidity(obj: any, prefix = '') {
      for (const [key, val] of Object.entries(obj)) {
        if (val && typeof val === 'object') {
          if ('$value' in val) {
            const ext = (val as any).$extensions;
            const allowAlpha = ext?.allowAlpha === true;
            const v = (val as any).$value;
            if (typeof v === 'string' && (v.includes('rgba') || v.includes('hsla'))) {
              expect(allowAlpha).toBe(true);
            }
          } else {
            validateSolidity(val, prefix ? `${prefix}.${key}` : key);
          }
        }
      }
    }
    validateSolidity(semantic);
  });

  it('contains full elevation stack (0-4) and instrument tokens without status LEDs', () => {
    expect(material.elevation).toHaveProperty('0');
    expect(material.elevation).toHaveProperty('1');
    expect(material.elevation).toHaveProperty('2');
    expect(material.elevation).toHaveProperty('3');
    expect(material.elevation).toHaveProperty('4');
    expect(material.instrument).toHaveProperty('bezel');
    expect(material.instrument).toHaveProperty('key');
    expect(material.instrument).toHaveProperty('lcd');
    expect(material.instrument).not.toHaveProperty('led');
  });

  it('keeps Blueprint defaults from overriding Vellum on a light document root', () => {
    const blueprint = fs.readFileSync(path.resolve('src/design/themes/blueprint.css'), 'utf8');
    expect(blueprint).toContain(":root:not([data-theme='light'])");
  });

  it('verifies contrast ratio helper for LCD digits on LCD background >= 7:1', () => {
    // #FACC15 on #0A1128
    function hexToRgb(hex: string): [number, number, number] {
      let clean = hex.replace('#', '');
      if (clean.length === 3) clean = clean.split('').map((c: string) => c + c).join('');
      const num = parseInt(clean, 16);
      return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
    }
    function luminance(r: number, g: number, b: number): number {
      const a = [r, g, b].map(v => {
        const norm = v / 255;
        return norm <= 0.03928 ? norm / 12.92 : Math.pow((norm + 0.055) / 1.055, 2.4);
      });
      return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
    }
    const [r1, g1, b1] = hexToRgb('#FACC15');
    const [r2, g2, b2] = hexToRgb('#0A1128');
    const lum1 = luminance(r1, g1, b1);
    const lum2 = luminance(r2, g2, b2);
    const ratio = (Math.max(lum1, lum2) + 0.05) / (Math.min(lum1, lum2) + 0.05);
    expect(ratio).toBeGreaterThanOrEqual(7.0);
  });
});

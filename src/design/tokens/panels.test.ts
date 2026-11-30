import { describe, it, expect } from 'vitest';

describe('F7 Panels & Overlays Engineering-Instrument Material Tests', () => {
  function hexToRgb(hex: string): [number, number, number] {
    let clean = hex.replace('#', '');
    if (clean.length === 3) clean = clean.split('').map(c => c + c).join('');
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

  function contrastRatio(hex1: string, hex2: string): number {
    const [r1, g1, b1] = hexToRgb(hex1);
    const [r2, g2, b2] = hexToRgb(hex2);
    const lum1 = luminance(r1, g1, b1);
    const lum2 = luminance(r2, g2, b2);
    return (Math.max(lum1, lum2) + 0.05) / (Math.min(lum1, lum2) + 0.05);
  }

  it('verifies contrast of Shape Library elements (Vellum & Blueprint)', () => {
    // Vellum: primary text on inset surface
    const vellumText = '#0F172A';
    const vellumInset = '#F1F3F5';
    expect(contrastRatio(vellumText, vellumInset)).toBeGreaterThanOrEqual(4.5);

    // Blueprint: primary text on panel surface
    const bpText = '#F8FAFC';
    const bpPanel = '#0F172A';
    expect(contrastRatio(bpText, bpPanel)).toBeGreaterThanOrEqual(4.5);
  });

  it('verifies command palette active-row visibility indicators', () => {
    // Selected command row uses accent-blue-subtle background with yellow indicator lamp
    const yellowLamp = '#FACC15';
    const blueSubtle = '#1E3A8A';
    expect(contrastRatio(yellowLamp, blueSubtle)).toBeGreaterThanOrEqual(4.5);
  });

  it('verifies properties panel field labels against surface', () => {
    const labelVellum = '#334155';
    const panelVellum = '#FFFFFF';
    expect(contrastRatio(labelVellum, panelVellum)).toBeGreaterThanOrEqual(4.5);

    const labelBp = '#CBD5E1';
    const panelBp = '#1E293B';
    expect(contrastRatio(labelBp, panelBp)).toBeGreaterThanOrEqual(4.5);
  });
});

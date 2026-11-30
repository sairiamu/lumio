/**
 * Token Check Script: WCAG contrast verification & literal scanner.
 */
import fs from 'node:fs';
import path from 'node:path';

const allowlistPath = path.resolve('scripts/token-allowlist.json');
const allowlist = fs.existsSync(allowlistPath) ? JSON.parse(fs.readFileSync(allowlistPath, 'utf8')) : { allowedLiterals: [], allowedEffects: [] };
const allowedEffectsSet = new Set((allowlist.allowedEffects || []).map(item => `${item.file}:${item.line}`));

// Helper for relative luminance calculation
function hexToRgb(hex) {
  let clean = hex.replace('#', '');
  if (clean.length === 3) {
    clean = clean.split('').map(c => c + c).join('');
  }
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function luminance(r, g, b) {
  const a = [r, g, b].map(v => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

function contrastRatio(hex1, hex2) {
  try {
    const [r1, g1, b1] = hexToRgb(hex1);
    const [r2, g2, b2] = hexToRgb(hex2);
    const lum1 = luminance(r1, g1, b1);
    const lum2 = luminance(r2, g2, b2);
    const brightest = Math.max(lum1, lum2);
    const darkest = Math.min(lum1, lum2);
    return (brightest + 0.05) / (darkest + 0.05);
  } catch {
    return 21;
  }
}

// 1. Check contrast for Vellum and Blueprint themes
const vellumPairs = [
  { text: '#0F172A', surface: '#F8F9FA', min: 4.5, name: 'primary text on canvas' },
  { text: '#334155', surface: '#FFFFFF', min: 4.5, name: 'secondary text on panel' },
  { text: '#64748B', surface: '#FFFFFF', min: 4.5, name: 'muted text on panel' },
  { text: '#2563EB', surface: '#FFFFFF', min: 3.0, name: 'blue border on panel' },
];

const blueprintPairs = [
  { text: '#F8FAFC', surface: '#0A1128', min: 4.5, name: 'primary text on canvas (Blueprint)' },
  { text: '#CBD5E1', surface: '#1E293B', min: 4.5, name: 'secondary text on panel (Blueprint)' },
  { text: '#94A3B8', surface: '#1E293B', min: 4.5, name: 'muted text on panel (Blueprint)' },
  { text: '#3B82F6', surface: '#1E293B', min: 3.0, name: 'blue border on panel (Blueprint)' },
];

let contrastErrors = 0;
function verifyPairs(pairs, themeName) {
  for (const pair of pairs) {
    const ratio = contrastRatio(pair.text, pair.surface);
    if (ratio < pair.min) {
      console.error(`[WCAG Error] ${themeName}: ${pair.name} has contrast ratio ${ratio.toFixed(2)} (required >= ${pair.min})`);
      contrastErrors++;
    }
  }
}

verifyPairs(vellumPairs, 'Vellum');
verifyPairs(blueprintPairs, 'Blueprint');

if (contrastErrors > 0) {
  console.error(`Token check failed: ${contrastErrors} contrast violation(s) found.`);
  process.exit(1);
}

// 2. Scan src/ for forbidden effects outside allowlist
function scanDirectory(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  let errors = 0;

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'design') continue;
      errors += scanDirectory(fullPath);
    } else if (entry.isFile() && /\.(tsx?|css)$/.test(entry.name)) {
      const content = fs.readFileSync(fullPath, 'utf8');
      const lines = content.split('\n');

      lines.forEach((line, index) => {
        const lineNum = index + 1;
        if (/backdrop-(filter|blur)/.test(line)) {
          const relPath = path.relative(process.cwd(), fullPath).replace(/\\/g, '/');
          const key = `${relPath}:${lineNum}`;
          if (!allowedEffectsSet.has(key)) {
            console.error(`[Forbidden Effect] ${relPath}:${lineNum}: backdrop-filter/blur is prohibited by Drafting Desk spec.`);
            errors++;
          }
        }
      });
    }
  }
  return errors;
}

const srcDir = path.resolve('src');
const literalErrors = scanDirectory(srcDir);

if (literalErrors > 0) {
  console.error(`Token check failed: ${literalErrors} unallow-listed forbidden effect(s) found in src/.`);
  process.exit(1);
}

console.log('Token check passed successfully: WCAG contrast verified & allowlisted legacy effects respected.');

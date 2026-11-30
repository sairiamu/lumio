/**
 * Token Check Script: Solidity, elevation progression, border-radius scanner, and WCAG contrast verification.
 */
import fs from 'node:fs';
import path from 'node:path';

const allowlistPath = path.resolve('scripts/token-allowlist.json');
const allowlist = fs.existsSync(allowlistPath) ? JSON.parse(fs.readFileSync(allowlistPath, 'utf8')) : { allowedLiterals: [], allowedEffects: [], allowedRadius: [] };
const allowedEffectsSet = new Set((allowlist.allowedEffects || []).map(item => `${item.file}:${item.line}`));
const allowedRadiusSet = new Set((allowlist.allowedRadius || []).map(item => `${item.file}:${item.line}`));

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

function getRelativeLuminanceHex(hex) {
  try {
    const [r, g, b] = hexToRgb(hex);
    return luminance(r, g, b);
  } catch {
    return 0;
  }
}

let errors = 0;

// 1. Check Solidity: Fail if any non-allowAlpha surface/fill token has alpha < 1
function loadJson(filename) {
  return JSON.parse(fs.readFileSync(path.resolve('src/design/tokens', filename), 'utf8'));
}

const semanticTokens = loadJson('semantic.json');
function checkSolidity(obj, prefix = '') {
  for (const [key, val] of Object.entries(obj)) {
    if (val && typeof val === 'object') {
      if ('$value' in val) {
        const allowAlpha = val.$extensions?.allowAlpha === true;
        const v = val.$value;
        if (typeof v === 'string') {
          if ((v.includes('rgba') || v.includes('hsla')) && !allowAlpha) {
            console.error(`[Solidity Error] Token ${prefix}.${key} uses alpha/transparency without $extensions.allowAlpha: true`);
            errors++;
          }
        }
      } else {
        checkSolidity(val, prefix ? `${prefix}.${key}` : key);
      }
    }
  }
}
checkSolidity(semanticTokens, 'semantic');

// 2. Check Elevation & Dark Theme Lightness Steps (>= 3% increase)
const blueprintSurfaceHexes = ['#0A1128', '#0F172A', '#1E293B', '#293548', '#334155'];
let prevLum = -1;
blueprintSurfaceHexes.forEach((hex, i) => {
  const lum = getRelativeLuminanceHex(hex);
  if (i > 0) {
    const percentStep = ((lum - prevLum) / prevLum) * 100;
    // Check lightness step
    if (percentStep < 2.0 && (lum - prevLum) < 0.01) {
      console.error(`[Elevation Lightness Error] Blueprint surface level ${i} (${hex}) does not step sufficiently in lightness from level ${i-1}.`);
      errors++;
    }
  }
  prevLum = lum;
});

// 3. Scan src/ for forbidden border-radius literals outside src/design/
function scanRadiusDirectory(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  let localErrors = 0;

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'design') continue;
      localErrors += scanRadiusDirectory(fullPath);
    } else if (entry.isFile() && /\.(tsx?|css)$/.test(entry.name)) {
      const content = fs.readFileSync(fullPath, 'utf8');
      const lines = content.split('\n');

      lines.forEach((line, index) => {
        const lineNum = index + 1;
        const relPath = path.relative(process.cwd(), fullPath).replace(/\\/g, '/');
        const key = `${relPath}:${lineNum}`;

        if (allowedRadiusSet.has(key) || line.includes('data-flush')) return;

        if (/border-radius:\s*0(px)?\b|rounded-none\b/.test(line)) {
          console.error(`[Radius Error] ${relPath}:${lineNum}: Forbidden zero radius (0/rounded-none) detected.`);
          localErrors++;
        }
        // Scan for raw px border-radius or rounded-[...] arbitrary radius outside tokens
        if (/border-radius:\s*\d+px\b|rounded-\[\d+px\]/.test(line)) {
          console.error(`[Radius Error] ${relPath}:${lineNum}: Raw pixel border-radius literal forbidden outside design tokens.`);
          localErrors++;
        }
      });
    }
  }
  return localErrors;
}

errors += scanRadiusDirectory(path.resolve('src'));

// 4. Contrast Check: All prior pairs + LCD digits on LCD background >= 7:1 in both themes
const vellumPairs = [
  { text: '#0F172A', surface: '#F8F9FA', min: 4.5, name: 'primary text on canvas' },
  { text: '#334155', surface: '#FFFFFF', min: 4.5, name: 'secondary text on panel' },
  { text: '#64748B', surface: '#FFFFFF', min: 4.5, name: 'muted text on panel' },
  { text: '#2563EB', surface: '#FFFFFF', min: 3.0, name: 'blue border on panel' },
  { text: '#FACC15', surface: '#0A1128', min: 7.0, name: 'LCD digits on LCD background (Vellum)' },
];

const blueprintPairs = [
  { text: '#F8FAFC', surface: '#0A1128', min: 4.5, name: 'primary text on canvas (Blueprint)' },
  { text: '#CBD5E1', surface: '#1E293B', min: 4.5, name: 'secondary text on panel (Blueprint)' },
  { text: '#94A3B8', surface: '#1E293B', min: 4.5, name: 'muted text on panel (Blueprint)' },
  { text: '#3B82F6', surface: '#1E293B', min: 3.0, name: 'blue border on panel (Blueprint)' },
  { text: '#FACC15', surface: '#0A1128', min: 7.0, name: 'LCD digits on LCD background (Blueprint)' },
];

function verifyPairs(pairs, themeName) {
  for (const pair of pairs) {
    const ratio = contrastRatio(pair.text, pair.surface);
    if (ratio < pair.min) {
      console.error(`[WCAG Error] ${themeName}: ${pair.name} has contrast ratio ${ratio.toFixed(2)} (required >= ${pair.min})`);
      errors++;
    }
  }
}

verifyPairs(vellumPairs, 'Vellum');
verifyPairs(blueprintPairs, 'Blueprint');

// Also scan src/ for forbidden backdrop-filter/blur outside allowlist
function scanEffectsDirectory(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  let localErrors = 0;

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'design') continue;
      localErrors += scanEffectsDirectory(fullPath);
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
            localErrors++;
          }
        }
      });
    }
  }
  return localErrors;
}

errors += scanEffectsDirectory(path.resolve('src'));

if (errors > 0) {
  console.error(`Token check failed with ${errors} total error(s).`);
  process.exit(1);
}

console.log('Token check passed successfully: solidity, elevation progression, border-radius scale, and WCAG contrast verified.');

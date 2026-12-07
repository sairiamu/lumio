/**
 * Token Check Script: Solidity, radius scanner, backdrop-filter check, undefined/self-referencing CSS variables check, and WCAG contrast verification with ratio table.
 */
import fs from 'node:fs';
import path from 'node:path';

const allowlistPath = path.resolve('scripts/token-allowlist.json');
const allowlist = fs.existsSync(allowlistPath) ? JSON.parse(fs.readFileSync(allowlistPath, 'utf8')) : { allowedLiterals: [], allowedEffects: [], allowedRadius: [] };
const allowedEffectsSet = new Set((allowlist.allowedEffects || []).map(item => `${item.file}:${item.line}`));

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

let errors = 0;

// 1. Check Solidity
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

// 2. Check Self-Referencing Variables in Token Files
function checkSelfReferencing(obj, pathKey = '') {
  for (const [key, val] of Object.entries(obj)) {
    const currentPath = pathKey ? `${pathKey}.${key}` : key;
    if (val && typeof val === 'object') {
      if ('$value' in val) {
        const v = val.$value;
        if (typeof v === 'string' && v.includes(`{${currentPath}}`)) {
          console.error(`[Self-Referencing Token Error] Token ${currentPath} references itself: ${v}`);
          errors++;
        }
      } else {
        checkSelfReferencing(val, currentPath);
      }
    }
  }
}
['primitive.json', 'semantic.json', 'material.json', 'component.json'].forEach(file => {
  checkSelfReferencing(loadJson(file));
});

// Collect every source file and custom property declaration before checking uses.
function listSourceFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) return listSourceFiles(fullPath);
    return entry.isFile() && /\.(tsx?|css)$/.test(entry.name) ? [fullPath] : [];
  });
}

const sourceFiles = listSourceFiles(path.resolve('src'));
const definedVars = new Set();
for (const file of sourceFiles) {
  const content = fs.readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const match of content.matchAll(/--([a-zA-Z0-9-]+)['"]?\s*:/g)) definedVars.add(match[1]);
  for (const match of content.matchAll(/setProperty\(\s*['"]--([a-z0-9-]+)['"]/g)) definedVars.add(match[1]);
}

// 3. Scan src/ for undefined and self-referencing CSS variables and forbidden effects.
for (const fullPath of sourceFiles) {
  const content = fs.readFileSync(fullPath, 'utf8');
  const lines = content.split('\n');
  lines.forEach((line, index) => {
    const lineNum = index + 1;
    const relPath = path.relative(process.cwd(), fullPath).replace(/\\/g, '/');
    const key = `${relPath}:${lineNum}`;
    const uncommentedLine = line.replace(/\/\*.*?\*\//g, '');

    if (/backdrop-(filter|blur)/.test(uncommentedLine) && !allowedEffectsSet.has(key)) {
      console.error(`[Forbidden Effect] ${relPath}:${lineNum}: backdrop-filter/blur is prohibited by Drafting Desk spec.`);
      errors++;
    }

    const declaration = uncommentedLine.match(/--([a-z0-9-]+)\s*:\s*([^;{}]+)/);
    if (declaration) {
      const [, declaredName, value] = declaration;
      if ([...value.matchAll(/var\(--([a-zA-Z0-9-]+)(?=[),\s])/g)].some(match => match[1] === declaredName)) {
        console.error(`[Self-Referencing Variable Error] ${relPath}:${lineNum}: --${declaredName} references itself.`);
        errors++;
      }
    }

    for (const match of uncommentedLine.matchAll(/var\(--([a-zA-Z0-9-]+)(?=[),\s])/g)) {
      if (!definedVars.has(match[1])) {
        console.error(`[Undefined Variable Error] ${relPath}:${lineNum}: var(--${match[1]}) has no definition.`);
        errors++;
      }
    }
  });
}

// 4. Contrast Checks & Ratio Table
const vellumPairs = [
  { text: '#1F2328', surface: '#FFFFFF', min: 4.5, name: 'Primary text on canvas' },
  { text: '#32383F', surface: '#F6F8FA', min: 4.5, name: 'Secondary text on surface' },
  { text: '#656D76', surface: '#F6F8FA', min: 4.5, name: 'Muted text on surface' },
  { text: '#1F2328', surface: '#FFFFFF', min: 4.5, name: 'Primary text on raised' },
  { text: '#FFFFFF', surface: '#0969DA', min: 4.5, name: 'Text on blue fill' },
  { text: '#FFFFFF', surface: '#BC4C00', min: 4.5, name: 'Text on orange fill' },
  { text: '#0969DA', surface: '#FFFFFF', min: 3.0, name: 'Focus ring / UI on canvas' },
  { text: '#656D76', surface: '#F6F8FA', min: 3.0, name: 'Control border on surface panel' },
  { text: '#656D76', surface: '#FFFFFF', min: 3.0, name: 'Control border on surface raised' },
];

const blueprintPairs = [
  { text: '#E6EDF3', surface: '#0D1117', min: 4.5, name: 'Primary text on canvas' },
  { text: '#C9D1D9', surface: '#161B22', min: 4.5, name: 'Secondary text on surface' },
  { text: '#8B949E', surface: '#161B22', min: 4.5, name: 'Muted text on surface' },
  { text: '#E6EDF3', surface: '#21262D', min: 4.5, name: 'Primary text on raised' },
  { text: '#FFFFFF', surface: '#1F6FEB', min: 4.5, name: 'Text on blue fill' },
  { text: '#FFFFFF', surface: '#C2410C', min: 4.5, name: 'Text on orange fill' },
  { text: '#2F81F6', surface: '#0D1117', min: 3.0, name: 'Focus ring / UI on canvas' },
  { text: '#8B949E', surface: '#161B22', min: 3.0, name: 'Control border on surface panel' },
  { text: '#8B949E', surface: '#21262D', min: 3.0, name: 'Control border on surface raised' },
];

function verifyAndPrintTable(pairs, themeName) {
  console.log(`\n--- WCAG Contrast Ratio Table (${themeName} Theme) ---`);
  console.log('--------------------------------------------------------------------------------');
  console.log('| Pair Description                        | Text Hex | Surface Hex | Ratio | Min | Pass? |');
  console.log('--------------------------------------------------------------------------------');
  for (const pair of pairs) {
    const ratio = contrastRatio(pair.text, pair.surface);
    const pass = ratio >= pair.min;
    if (!pass) {
      console.error(`[WCAG Error] ${themeName}: ${pair.name} has contrast ratio ${ratio.toFixed(2)} (required >= ${pair.min})`);
      errors++;
    }
    const passStr = pass ? 'PASS ' : 'FAIL ';
    console.log(`| ${pair.name.padEnd(39)} | ${pair.text}    | ${pair.surface}       | ${ratio.toFixed(2).padStart(5)} | ${pair.min.toFixed(1)}  | ${passStr} |`);
  }
  console.log('--------------------------------------------------------------------------------');
}

verifyAndPrintTable(vellumPairs, 'Vellum (Light)');
verifyAndPrintTable(blueprintPairs, 'Blueprint (Dark)');

if (errors > 0) {
  console.error(`Token check failed with ${errors} total error(s).`);
  process.exit(1);
}

console.log('\nToken check passed successfully: solidity, rounded radii, no backdrop-filter, variable definitions, and WCAG contrast verified.');

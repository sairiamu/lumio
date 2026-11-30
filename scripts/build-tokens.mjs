/**
 * GENERATED, do not edit directly. Build script for design tokens.
 */
import fs from 'node:fs';
import path from 'node:path';

const tokensDir = path.resolve('src/design/tokens');
const themesDir = path.resolve('src/design/themes');
const designDir = path.resolve('src/design');

fs.mkdirSync(themesDir, { recursive: true });

function loadJson(filename) {
  return JSON.parse(fs.readFileSync(path.join(tokensDir, filename), 'utf8'));
}

const primitive = loadJson('primitive.json');
const semantic = loadJson('semantic.json');
const material = loadJson('material.json');
const component = loadJson('component.json');

function flattenTokens(obj, prefix = '') {
  let result = {};
  for (const [key, val] of Object.entries(obj)) {
    const name = prefix ? `${prefix}-${key}` : key;
    if (val && typeof val === 'object' && '$value' in val) {
      result[name] = val.$value;
    } else if (val && typeof val === 'object') {
      Object.assign(result, flattenTokens(val, name));
    }
  }
  return result;
}

const primitivesFlat = flattenTokens(primitive);
const semanticFlat = flattenTokens(semantic);
const materialFlat = flattenTokens(material);
const componentFlat = flattenTokens(component);

function resolveValue(val, flatMap) {
  if (typeof val === 'string' && val.startsWith('{') && val.endsWith('}')) {
    const key = val.slice(1, -1).replace(/\./g, '-');
    if (flatMap[key]) {
      return resolveValue(flatMap[key], flatMap);
    }
    const primKey = val.slice(1, -1).replace(/\./g, '-');
    if (primitivesFlat[primKey]) {
      return primitivesFlat[primKey];
    }
  }
  return val;
}

const allFlat = { ...primitivesFlat, ...semanticFlat, ...materialFlat, ...componentFlat };
const resolvedSemantic = {};
for (const [k, v] of Object.entries(semanticFlat)) {
  resolvedSemantic[k] = resolveValue(v, { ...primitivesFlat, ...semanticFlat });
}

const resolvedMaterial = {};
for (const [k, v] of Object.entries(materialFlat)) {
  resolvedMaterial[k] = resolveValue(v, { ...primitivesFlat, ...semanticFlat, ...materialFlat });
}

const resolvedComponent = {};
for (const [k, v] of Object.entries(componentFlat)) {
  resolvedComponent[k] = resolveValue(v, { ...primitivesFlat, ...semanticFlat, ...materialFlat, ...componentFlat });
}

// Vellum Theme (Light)
const vellumCss = `/* GENERATED, do not edit */
[data-theme='light'], :root {
  --surface-canvas: ${resolvedSemantic['surface-canvas']};
  --surface-panel: ${resolvedSemantic['surface-panel']};
  --surface-raised: ${resolvedSemantic['surface-raised']};
  --surface-inset: ${resolvedSemantic['surface-inset']};
  --surface-overlay: ${resolvedSemantic['surface-overlay']};

  --border-subtle: ${resolvedSemantic['border-subtle']};
  --border-default: ${resolvedSemantic['border-default']};
  --border-strong: ${resolvedSemantic['border-strong']};
  --border-focus: ${resolvedSemantic['border-focus']};

  --text-primary: ${resolvedSemantic['text-primary']};
  --text-secondary: ${resolvedSemantic['text-secondary']};
  --text-muted: ${resolvedSemantic['text-muted']};
  --text-on-accent: ${resolvedSemantic['text-on-accent']};
  --text-link: ${resolvedSemantic['text-link']};

  --accent-blue-default: ${resolvedSemantic['accent-blue-default']};
  --accent-blue-hover: ${resolvedSemantic['accent-blue-hover']};
  --accent-blue-active: ${resolvedSemantic['accent-blue-active']};
  --accent-blue-subtle: ${resolvedSemantic['accent-blue-subtle']};

  --accent-yellow-default: ${resolvedSemantic['accent-yellow-default']};
  --accent-yellow-hover: ${resolvedSemantic['accent-yellow-hover']};
  --accent-yellow-active: ${resolvedSemantic['accent-yellow-active']};
  --accent-yellow-subtle: ${resolvedSemantic['accent-yellow-subtle']};

  --status-success: ${resolvedSemantic['status-success']};
  --status-warning: ${resolvedSemantic['status-warning']};
  --status-danger: ${resolvedSemantic['status-danger']};
  --status-info: ${resolvedSemantic['status-info']};

  --elevation-0: ${resolvedMaterial['elevation-0']};
  --elevation-1: ${resolvedMaterial['elevation-1']};
  --elevation-2: ${resolvedMaterial['elevation-2']};
  --elevation-3: ${resolvedMaterial['elevation-3']};
  --elevation-4: ${resolvedMaterial['elevation-4']};

  --bevel-raised: ${resolvedMaterial['bevel-raised']};
  --bevel-inset: ${resolvedMaterial['bevel-inset']};

  --instrument-bezel: ${resolvedMaterial['instrument-bezel']};
  --instrument-key: ${resolvedMaterial['instrument-key']};
  --instrument-key-pressed: ${resolvedMaterial['instrument-key-pressed']};
  --instrument-well: ${resolvedMaterial['instrument-well']};
  --instrument-etched-text: ${resolvedMaterial['instrument-etched-text']};
  --instrument-lcd-bg: ${resolvedMaterial['instrument-lcd-bg']};
  --instrument-lcd-fg: ${resolvedMaterial['instrument-lcd-fg']};
  --instrument-lcd-shadow: ${resolvedMaterial['instrument-lcd-shadow']};
  --instrument-led-off: ${resolvedMaterial['instrument-led-off']};
  --instrument-led-blue: ${resolvedMaterial['instrument-led-blue']};
  --instrument-led-yellow: ${resolvedMaterial['instrument-led-yellow']};
  --instrument-led-ok: ${resolvedMaterial['instrument-led-ok']};
  --instrument-led-warn: ${resolvedMaterial['instrument-led-warn']};
  --instrument-led-error: ${resolvedMaterial['instrument-led-error']};
  --instrument-jack-ring: ${resolvedMaterial['instrument-jack-ring']};
  --instrument-jack-hole: ${resolvedMaterial['instrument-jack-hole']};
  --instrument-cable-width: ${resolvedMaterial['instrument-cable-width']};
  --instrument-cable-selected: ${resolvedMaterial['instrument-cable-selected']};

  --gradient-surface-raised: ${resolvedMaterial['gradient-surface-raised']};
  --gradient-surface-inset: ${resolvedMaterial['gradient-surface-inset']};
  --gradient-key: ${resolvedMaterial['gradient-key']};
  --gradient-key-pressed: ${resolvedMaterial['gradient-key-pressed']};
  --gradient-key-accent-blue: ${resolvedMaterial['gradient-key-accent-blue']};
  --gradient-key-accent-yellow: ${resolvedMaterial['gradient-key-accent-yellow']};
  --gradient-header-band: ${resolvedMaterial['gradient-header-band']};

  --texture-paper: ${resolvedMaterial['texture-paper']};
}

[data-fx='lite'] {
  --elevation-1: none;
  --elevation-2: none;
  --elevation-3: none;
  --elevation-4: none;
  --bevel-raised: none;
  --bevel-inset: none;
  --gradient-surface-raised: none;
  --gradient-surface-inset: none;
  --gradient-key: none;
  --gradient-key-pressed: none;
}
`;

// Blueprint Theme (Dark)
const blueprintCss = `/* GENERATED, do not edit */
[data-theme='dark'] {
  --surface-canvas: ${primitivesFlat['color-neutral-950']};
  --surface-panel: ${primitivesFlat['color-neutral-900']};
  --surface-raised: ${primitivesFlat['color-neutral-800']};
  --surface-inset: ${primitivesFlat['color-neutral-950']};
  --surface-overlay: ${primitivesFlat['color-neutral-900']};

  --border-subtle: ${primitivesFlat['color-neutral-700']};
  --border-default: ${primitivesFlat['color-neutral-600']};
  --border-strong: ${primitivesFlat['color-neutral-400']};
  --border-focus: ${primitivesFlat['color-blue-400']};

  --text-primary: ${primitivesFlat['color-neutral-50']};
  --text-secondary: ${primitivesFlat['color-neutral-200']};
  --text-muted: ${primitivesFlat['color-neutral-400']};
  --text-on-accent: ${primitivesFlat['color-neutral-900']};
  --text-link: ${primitivesFlat['color-blue-400']};

  --accent-blue-default: ${primitivesFlat['color-blue-500']};
  --accent-blue-hover: ${primitivesFlat['color-blue-400']};
  --accent-blue-active: ${primitivesFlat['color-blue-600']};
  --accent-blue-subtle: ${primitivesFlat['color-blue-900']};

  --accent-yellow-default: ${primitivesFlat['color-yellow-400']};
  --accent-yellow-hover: ${primitivesFlat['color-yellow-300']};
  --accent-yellow-active: ${primitivesFlat['color-yellow-500']};
  --accent-yellow-subtle: ${primitivesFlat['color-yellow-950']};

  --status-success: ${primitivesFlat['color-status-success']};
  --status-warning: ${primitivesFlat['color-status-warning']};
  --status-danger: ${primitivesFlat['color-status-danger']};
  --status-info: ${primitivesFlat['color-status-info']};

  --elevation-0: none;
  --elevation-1: 0 1px 2px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.08);
  --elevation-2: 0 4px 6px -1px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1);
  --elevation-3: 0 10px 15px -3px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.12);
  --elevation-4: 0 20px 25px -5px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.15);

  --bevel-raised: inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 1px 2px rgba(0, 0, 0, 0.4);
  --bevel-inset: inset 0 2px 4px rgba(0, 0, 0, 0.5);

  --instrument-bezel: inset 0 1px 0 rgba(255, 255, 255, 0.15), 0 2px 4px rgba(0, 0, 0, 0.5);
  --instrument-key: inset 0 1px 0 rgba(255, 255, 255, 0.15), 0 1px 3px rgba(0, 0, 0, 0.4);
  --instrument-key-pressed: inset 0 2px 4px rgba(0, 0, 0, 0.6), 0 0 1px rgba(0, 0, 0, 0.5);
  --instrument-well: inset 0 2px 4px rgba(0, 0, 0, 0.6), inset 0 1px 2px rgba(0, 0, 0, 0.4);
  --instrument-etched-text: 0 1px 0 rgba(0, 0, 0, 0.9);
  --instrument-lcd-bg: ${primitivesFlat['color-neutral-950']};
  --instrument-lcd-fg: ${primitivesFlat['color-yellow-400']};
  --instrument-lcd-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.9);
  --instrument-led-off: ${primitivesFlat['color-neutral-500']};
  --instrument-led-blue: ${primitivesFlat['color-blue-400']};
  --instrument-led-yellow: ${primitivesFlat['color-yellow-400']};
  --instrument-led-ok: ${primitivesFlat['color-status-success']};
  --instrument-led-warn: ${primitivesFlat['color-status-warning']};
  --instrument-led-error: ${primitivesFlat['color-status-danger']};
  --instrument-jack-ring: ${primitivesFlat['color-neutral-500']};
  --instrument-jack-hole: ${primitivesFlat['color-neutral-950']};
  --instrument-cable-width: 2px;
  --instrument-cable-selected: ${primitivesFlat['color-yellow-400']};

  --gradient-surface-raised: linear-gradient(to bottom, #1E293B, #0F172A);
  --gradient-surface-inset: linear-gradient(to bottom, #0A1128, #0F172A);
  --gradient-key: linear-gradient(to bottom, #334155, #1E293B);
  --gradient-key-pressed: linear-gradient(to bottom, #0F172A, #1E293B);
  --gradient-key-accent-blue: linear-gradient(to bottom, #60A5FA, #3B82F6);
  --gradient-key-accent-yellow: linear-gradient(to bottom, #FACC15, #EAB308);
  --gradient-header-band: linear-gradient(to right, #3B82F6, #2563EB);

  --texture-paper: none;
}

[data-fx='lite'] {
  --elevation-1: none;
  --elevation-2: none;
  --elevation-3: none;
  --elevation-4: none;
  --bevel-raised: none;
  --bevel-inset: none;
  --gradient-surface-raised: none;
  --gradient-surface-inset: none;
  --gradient-key: none;
  --gradient-key-pressed: none;
}
`;

fs.writeFileSync(path.join(themesDir, 'vellum.css'), vellumCss, 'utf8');
fs.writeFileSync(path.join(themesDir, 'blueprint.css'), blueprintCss, 'utf8');

// tokens.css combining themes and Tailwind v4 @theme
const tokensCss = `/* GENERATED, do not edit directly */
@import "./themes/vellum.css";
@import "./themes/blueprint.css";

@theme {
  --color-surface-canvas: var(--surface-canvas);
  --color-surface-panel: var(--surface-panel);
  --color-surface-raised: var(--surface-raised);
  --color-surface-inset: var(--surface-inset);
  --color-surface-overlay: var(--surface-overlay);

  --color-border-subtle: var(--border-subtle);
  --color-border-default: var(--border-default);
  --color-border-strong: var(--border-strong);
  --color-border-focus: var(--border-focus);

  --color-text-primary: var(--text-primary);
  --color-text-secondary: var(--text-secondary);
  --color-text-muted: var(--text-muted);
  --color-text-on-accent: var(--text-on-accent);
  --color-text-link: var(--text-link);

  --color-accent-blue-default: var(--accent-blue-default);
  --color-accent-blue-hover: var(--accent-blue-hover);
  --color-accent-blue-active: var(--accent-blue-active);
  --color-accent-blue-subtle: var(--accent-blue-subtle);

  --color-accent-yellow-default: var(--accent-yellow-default);
  --color-accent-yellow-hover: var(--accent-yellow-hover);
  --color-accent-yellow-active: var(--accent-yellow-active);
  --color-accent-yellow-subtle: var(--accent-yellow-subtle);

  --color-status-success: var(--status-success);
  --color-status-warning: var(--status-warning);
  --color-status-danger: var(--status-danger);
  --color-status-info: var(--status-info);

  --font-sans: ${primitivesFlat['fontFamily-sans']};
  --font-mono: ${primitivesFlat['fontFamily-mono']};
}
`;

fs.writeFileSync(path.join(designDir, 'tokens.css'), tokensCss, 'utf8');
console.log('Design tokens successfully built into CSS variables and Tailwind v4 @theme.');

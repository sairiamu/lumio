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

function extractThemeTokens(obj, themeKey, prefix = '') {
  let result = {};
  for (const [key, val] of Object.entries(obj)) {
    const name = prefix ? `${prefix}-${key}` : key;
    if (val && typeof val === 'object') {
      if (themeKey in val && '$value' in val[themeKey]) {
        result[name] = val[themeKey].$value;
      } else if ('$value' in val) {
        result[name] = val.$value;
      } else {
        Object.assign(result, extractThemeTokens(val, themeKey, name));
      }
    }
  }
  return result;
}

const semanticLightFlat = extractThemeTokens(semantic, 'light');
const semanticDarkFlat = extractThemeTokens(semantic, 'dark');

const materialLightFlat = extractThemeTokens(material, 'light');
const materialDarkFlat = extractThemeTokens(material, 'dark');

const componentFlat = flattenTokens(component);
const borderRadiusCss = Object.entries(flattenTokens(primitive.borderRadius || {}))
  .map(([name, value]) => `  --borderRadius-${name}: ${value};`)
  .join('\n');

function resolveValue(val, flatMap) {
  if (typeof val === 'string' && val.startsWith('{') && val.endsWith('}')) {
    const key = val.slice(1, -1).replace(/\./g, '-');
    if (flatMap[key]) {
      return resolveValue(flatMap[key], flatMap);
    }
    if (primitivesFlat[key]) {
      return primitivesFlat[key];
    }
  }
  return val;
}

const resolvedSemanticLight = {};
for (const [k, v] of Object.entries(semanticLightFlat)) {
  resolvedSemanticLight[k] = resolveValue(v, { ...primitivesFlat, ...semanticLightFlat });
}

const resolvedSemanticDark = {};
for (const [k, v] of Object.entries(semanticDarkFlat)) {
  resolvedSemanticDark[k] = resolveValue(v, { ...primitivesFlat, ...semanticDarkFlat });
}

const resolvedMaterialLight = {};
for (const [k, v] of Object.entries(materialLightFlat)) {
  resolvedMaterialLight[k] = resolveValue(v, { ...primitivesFlat, ...semanticLightFlat, ...materialLightFlat });
}

const resolvedMaterialDark = {};
for (const [k, v] of Object.entries(materialDarkFlat)) {
  resolvedMaterialDark[k] = resolveValue(v, { ...primitivesFlat, ...semanticDarkFlat, ...materialDarkFlat });
}

// Vellum Theme (Light)
const vellumCss = `/* GENERATED, do not edit */
[data-theme='light'] {
  --surface-canvas: ${resolvedSemanticLight['surface-canvas']};
  --surface-panel: ${resolvedSemanticLight['surface-surface']};
  --surface-raised: ${resolvedSemanticLight['surface-raised']};
  --surface-inset: ${resolvedSemanticLight['surface-inset']};
  --surface-overlay: ${resolvedSemanticLight['surface-overlay']};
  --presentation-background-white: ${resolvedSemanticLight['surface-presentation-background-white']};
  --presentation-background-grey: ${resolvedSemanticLight['surface-presentation-background-grey']};
  --presentation-background-dark: ${resolvedSemanticLight['surface-presentation-background-dark']};
  --presentation-background-blue: ${resolvedSemanticLight['surface-presentation-background-blue']};

  --border-subtle: ${resolvedSemanticLight['border-subtle']};
  --border-default: ${resolvedSemanticLight['border-default']};
  --border-strong: ${resolvedSemanticLight['border-strong']};
  --border-control: ${resolvedSemanticLight['border-control']};
  --border-focus: ${resolvedSemanticLight['border-focus']};
  --grid-color: ${resolvedSemanticLight['surface-grid']};
  --grid-color-strong: ${resolvedSemanticLight['surface-grid-strong']};

  --text-primary: ${resolvedSemanticLight['text-primary']};
  --text-ink: ${resolvedSemanticLight['text-ink']};
  --text-secondary: ${resolvedSemanticLight['text-secondary']};
  --text-muted: ${resolvedSemanticLight['text-muted']};
  --text-on-accent: ${resolvedSemanticLight['text-on-accent']};
  --text-link: ${resolvedSemanticLight['text-link']};

  --accent-primary-default: ${resolvedSemanticLight['accent-primary-default']};
  --accent-primary-hover: ${resolvedSemanticLight['accent-primary-hover']};
  --accent-primary-active: ${resolvedSemanticLight['accent-primary-active']};
  --accent-primary-subtle: ${resolvedSemanticLight['accent-primary-subtle']};

  --accent-secondary-default: ${resolvedSemanticLight['accent-secondary-default']};
  --accent-secondary-hover: ${resolvedSemanticLight['accent-secondary-hover']};
  --accent-secondary-active: ${resolvedSemanticLight['accent-secondary-active']};
  --accent-secondary-subtle: ${resolvedSemanticLight['accent-secondary-subtle']};

  --status-success: ${resolvedSemanticLight['status-success']};
  --status-warning: ${resolvedSemanticLight['status-warning']};
  --status-danger: ${resolvedSemanticLight['status-danger']};
  --status-info: ${resolvedSemanticLight['status-info']};

  --focus-ring: ${resolvedSemanticLight['focus-ring']};

  --elevation-0: ${resolvedMaterialLight['elevation-0']};
  --elevation-1: ${resolvedMaterialLight['elevation-1']};
  --elevation-2: ${resolvedMaterialLight['elevation-2']};
  --elevation-3: ${resolvedMaterialLight['elevation-3']};
  --elevation-4: ${resolvedMaterialLight['elevation-4']};

  --bevel-raised: ${resolvedMaterialLight['bevel-raised']};
  --bevel-inset: ${resolvedMaterialLight['bevel-inset']};

  --instrument-bezel: ${resolvedMaterialLight['instrument-bezel']};
  --instrument-key: ${resolvedMaterialLight['instrument-key']};
  --instrument-key-pressed: ${resolvedMaterialLight['instrument-key-pressed']};
  --instrument-well: ${resolvedMaterialLight['instrument-well']};
  --instrument-etched-text: ${resolvedMaterialLight['instrument-etched-text']};
  --instrument-lcd-bg: ${resolvedMaterialLight['instrument-lcd-bg']};
  --instrument-lcd-fg: ${resolvedMaterialLight['instrument-lcd-fg']};
  --instrument-lcd-shadow: ${resolvedMaterialLight['instrument-lcd-shadow']};
  --instrument-led-off: ${resolvedMaterialLight['instrument-led-off']};
  --instrument-led-blue: ${resolvedMaterialLight['instrument-led-blue']};
  --instrument-led-orange: ${resolvedMaterialLight['instrument-led-orange']};
  --instrument-led-ok: ${resolvedMaterialLight['instrument-led-ok']};
  --instrument-led-warn: ${resolvedMaterialLight['instrument-led-warn']};
  --instrument-led-error: ${resolvedMaterialLight['instrument-led-error']};
  --instrument-jack-ring: ${resolvedMaterialLight['instrument-jack-ring']};
  --instrument-jack-hole: ${resolvedMaterialLight['instrument-jack-hole']};
  --instrument-cable-width: ${resolvedMaterialLight['instrument-cable-width']};
  --instrument-cable-selected: ${resolvedMaterialLight['instrument-cable-selected']};

  --gradient-surface-raised: ${resolvedMaterialLight['gradient-surface-raised']};
  --gradient-surface-inset: ${resolvedMaterialLight['gradient-surface-inset']};
  --gradient-key: ${resolvedMaterialLight['gradient-key']};
  --gradient-key-pressed: ${resolvedMaterialLight['gradient-key-pressed']};
  --gradient-key-accent-blue: ${resolvedMaterialLight['gradient-key-accent-blue']};
  --gradient-key-accent-orange: ${resolvedMaterialLight['gradient-key-accent-orange']};
  --gradient-header-band: ${resolvedMaterialLight['gradient-header-band']};

  --texture-paper: ${resolvedMaterialLight['texture-paper']};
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

// Blueprint Theme is the default, but must not override Vellum on a light root.
const blueprintCss = `/* GENERATED, do not edit */
[data-theme='dark'], :root:not([data-theme='light']) {
  --surface-canvas: ${resolvedSemanticDark['surface-canvas']};
  --surface-panel: ${resolvedSemanticDark['surface-surface']};
  --surface-raised: ${resolvedSemanticDark['surface-raised']};
  --surface-inset: ${resolvedSemanticDark['surface-inset']};
  --surface-overlay: ${resolvedSemanticDark['surface-overlay']};
  --presentation-background-white: ${resolvedSemanticDark['surface-presentation-background-white']};
  --presentation-background-grey: ${resolvedSemanticDark['surface-presentation-background-grey']};
  --presentation-background-dark: ${resolvedSemanticDark['surface-presentation-background-dark']};
  --presentation-background-blue: ${resolvedSemanticDark['surface-presentation-background-blue']};

  --border-subtle: ${resolvedSemanticDark['border-subtle']};
  --border-default: ${resolvedSemanticDark['border-default']};
  --border-strong: ${resolvedSemanticDark['border-strong']};
  --border-control: ${resolvedSemanticDark['border-control']};
  --border-focus: ${resolvedSemanticDark['border-focus']};
  --grid-color: ${resolvedSemanticDark['surface-grid']};
  --grid-color-strong: ${resolvedSemanticDark['surface-grid-strong']};

  --text-primary: ${resolvedSemanticDark['text-primary']};
  --text-ink: ${resolvedSemanticDark['text-ink']};
  --text-secondary: ${resolvedSemanticDark['text-secondary']};
  --text-muted: ${resolvedSemanticDark['text-muted']};
  --text-on-accent: ${resolvedSemanticDark['text-on-accent']};
  --text-link: ${resolvedSemanticDark['text-link']};

  --accent-primary-default: ${resolvedSemanticDark['accent-primary-default']};
  --accent-primary-hover: ${resolvedSemanticDark['accent-primary-hover']};
  --accent-primary-active: ${resolvedSemanticDark['accent-primary-active']};
  --accent-primary-subtle: ${resolvedSemanticDark['accent-primary-subtle']};

  --accent-secondary-default: ${resolvedSemanticDark['accent-secondary-default']};
  --accent-secondary-hover: ${resolvedSemanticDark['accent-secondary-hover']};
  --accent-secondary-active: ${resolvedSemanticDark['accent-secondary-active']};
  --accent-secondary-subtle: ${resolvedSemanticDark['accent-secondary-subtle']};

  --status-success: ${resolvedSemanticDark['status-success']};
  --status-warning: ${resolvedSemanticDark['status-warning']};
  --status-danger: ${resolvedSemanticDark['status-danger']};
  --status-info: ${resolvedSemanticDark['status-info']};

  --focus-ring: ${resolvedSemanticDark['focus-ring']};

  --elevation-0: ${resolvedMaterialDark['elevation-0']};
  --elevation-1: ${resolvedMaterialDark['elevation-1']};
  --elevation-2: ${resolvedMaterialDark['elevation-2']};
  --elevation-3: ${resolvedMaterialDark['elevation-3']};
  --elevation-4: ${resolvedMaterialDark['elevation-4']};

  --bevel-raised: ${resolvedMaterialDark['bevel-raised']};
  --bevel-inset: ${resolvedMaterialDark['bevel-inset']};

  --instrument-bezel: ${resolvedMaterialDark['instrument-bezel']};
  --instrument-key: ${resolvedMaterialDark['instrument-key']};
  --instrument-key-pressed: ${resolvedMaterialDark['instrument-key-pressed']};
  --instrument-well: ${resolvedMaterialDark['instrument-well']};
  --instrument-etched-text: ${resolvedMaterialDark['instrument-etched-text']};
  --instrument-lcd-bg: ${resolvedMaterialDark['instrument-lcd-bg']};
  --instrument-lcd-fg: ${resolvedMaterialDark['instrument-lcd-fg']};
  --instrument-lcd-shadow: ${resolvedMaterialDark['instrument-lcd-shadow']};
  --instrument-led-off: ${resolvedMaterialDark['instrument-led-off']};
  --instrument-led-blue: ${resolvedMaterialDark['instrument-led-blue']};
  --instrument-led-orange: ${resolvedMaterialDark['instrument-led-orange']};
  --instrument-led-ok: ${resolvedMaterialDark['instrument-led-ok']};
  --instrument-led-warn: ${resolvedMaterialDark['instrument-led-warn']};
  --instrument-led-error: ${resolvedMaterialDark['instrument-led-error']};
  --instrument-jack-ring: ${resolvedMaterialDark['instrument-jack-ring']};
  --instrument-jack-hole: ${resolvedMaterialDark['instrument-jack-hole']};
  --instrument-cable-width: ${resolvedMaterialDark['instrument-cable-width']};
  --instrument-cable-selected: ${resolvedMaterialDark['instrument-cable-selected']};

  --gradient-surface-raised: ${resolvedMaterialDark['gradient-surface-raised']};
  --gradient-surface-inset: ${resolvedMaterialDark['gradient-surface-inset']};
  --gradient-key: ${resolvedMaterialDark['gradient-key']};
  --gradient-key-pressed: ${resolvedMaterialDark['gradient-key-pressed']};
  --gradient-key-accent-blue: ${resolvedMaterialDark['gradient-key-accent-blue']};
  --gradient-key-accent-orange: ${resolvedMaterialDark['gradient-key-accent-orange']};
  --gradient-header-band: ${resolvedMaterialDark['gradient-header-band']};

  --texture-paper: ${resolvedMaterialDark['texture-paper']};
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

:root {
${borderRadiusCss}
}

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
  --color-text-ink: var(--text-ink);
  --color-text-secondary: var(--text-secondary);
  --color-text-muted: var(--text-muted);
  --color-text-on-accent: var(--text-on-accent);
  --color-text-link: var(--text-link);

  --color-accent-blue-default: var(--accent-primary-default);
  --color-accent-blue-hover: var(--accent-primary-hover);
  --color-accent-blue-active: var(--accent-primary-active);
  --color-accent-blue-subtle: var(--accent-primary-subtle);

  --color-accent-orange-default: var(--accent-secondary-default);
  --color-accent-orange-hover: var(--accent-secondary-hover);
  --color-accent-orange-active: var(--accent-secondary-active);
  --color-accent-orange-subtle: var(--accent-secondary-subtle);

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

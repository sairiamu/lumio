/** Return CSS custom-property declarations found in a set of source files. */
export function collectDefinedVariables(files) {
  const definedVars = new Set();
  for (const { content } of files) {
    const uncommented = content.replace(/\/\*[\s\S]*?\*\//g, '');
    for (const match of uncommented.matchAll(/--([a-zA-Z0-9-]+)['"]?\s*:/g)) definedVars.add(match[1]);
    for (const match of uncommented.matchAll(/setProperty\(\s*['"]--([a-z0-9-]+)['"]/g)) definedVars.add(match[1]);
  }
  return definedVars;
}

/** Find undeclared var() references and custom properties that reference themselves. */
export function findCssVariableErrors(files) {
  const definedVars = collectDefinedVariables(files);
  const errors = [];

  for (const { path, content } of files) {
    const uncommented = content.replace(/\/\*[\s\S]*?\*\//g, '');
    const lines = uncommented.split('\n');
    lines.forEach((line, index) => {
      const declaration = line.match(/--([a-z0-9-]+)\s*:\s*([^;{}]+)/);
      if (declaration) {
        const [, declaredName, value] = declaration;
        if ([...value.matchAll(/var\(--([a-zA-Z0-9-]+)(?=[),\s])/g)].some(match => match[1] === declaredName)) {
          errors.push({ type: 'self-reference', path, line: index + 1, variable: declaredName });
        }
      }

      for (const match of line.matchAll(/var\(--([a-zA-Z0-9-]+)(?=[),\s])/g)) {
        if (!definedVars.has(match[1])) {
          errors.push({ type: 'undefined', path, line: index + 1, variable: match[1] });
        }
      }
    });
  }
  return errors;
}

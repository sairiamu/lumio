import { describe, expect, it } from 'vitest';
import { parsePackConflictChoice, showPackConflictDialog } from '../hooks/useProjectPack';

describe('pack project id conflict UI', () => {
  it('maps each explicit choice and treats dismissal as cancel', () => {
    expect(parsePackConflictChoice('1')).toBe('open-existing');
    expect(parsePackConflictChoice('2')).toBe('import-copy');
    expect(parsePackConflictChoice(null)).toBe('cancel');
  });

  it('presents accessible open/copy choices and resolves the selected action', async () => {
    const result = showPackConflictDialog('Cloud Map');
    const dialog = document.querySelector('dialog[aria-labelledby="pack-conflict-title"]');
    expect(dialog?.textContent).toContain('Cloud Map');
    const copyButton = dialog?.querySelector<HTMLButtonElement>('[value="import-copy"]');
    expect(copyButton?.textContent).toContain('Import as copy');
    copyButton?.click();
    await expect(result).resolves.toBe('import-copy');
    expect(document.querySelector('dialog[aria-labelledby="pack-conflict-title"]')).toBeNull();
  });
});

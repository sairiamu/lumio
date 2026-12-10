import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import iconManifest from '../assets/cloud-icons/icons.json';
import { awsProvider } from '../data/providers/awsProvider';
import { azureProvider } from '../data/providers/azureProvider';
import { gcpProvider } from '../data/providers/gcpProvider';
import { CORE_PROVIDER } from '../data/providers/coreProvider';

const iconRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../assets/cloud-icons');
const manifestEntries = iconManifest as Array<{ id: string; file: string }>;
const manifestIds = new Set(manifestEntries.map(({ id }) => id));

describe('cloud catalog icons', () => {
  it('maps every cloud catalog icon id to an existing SVG asset', () => {
    const cloudItems = [...awsProvider.items, ...azureProvider.items, ...gcpProvider.items];
    expect(cloudItems.length).toBeGreaterThan(0);
    for (const item of cloudItems) {
      expect(manifestIds.has(item.icon), `${item.id} icon ${item.icon}`).toBe(true);
      const entry = manifestEntries.find(({ id }) => id === item.icon);
      expect(entry && existsSync(resolve(iconRoot, entry.file)), `${item.id} file`).toBe(true);
    }
  });

  it('keeps existing Lucide catalog icon values intact', () => {
    expect(CORE_PROVIDER.items.find(({ id }) => id === 'tech_postgresql')?.icon).toBe('Database');
  });
});

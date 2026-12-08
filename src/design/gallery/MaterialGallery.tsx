import React, { useState } from 'react';
import { Key, Lcd, Led, Plate, Bezel } from '../primitives';

export const MaterialGallery: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [fxMode, setFxMode] = useState<'default' | 'lite'>('default');
  const [activeKey, setActiveKey] = useState(true);

  if (!import.meta.env.DEV) {
    return null;
  }

  return (
    <div
      data-theme={theme}
      data-fx={fxMode}
      className="p-8 min-h-screen bg-[var(--surface-canvas)] text-[var(--text-primary)] font-sans"
    >
      <div className="max-w-6xl mx-auto flex flex-col gap-8">
        {/* Gallery Header & Controls */}
        <div className="flex items-center justify-between border-b border-[var(--border-default)] pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Drafting Desk Material & Instrument Gallery</h1>
            <p className="text-sm text-[var(--text-muted)]">Verified physical instrument tokens, elevations, and radius scales.</p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="px-4 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border-default)] shadow-sm font-medium text-sm"
            >
              Theme: {theme === 'light' ? 'Vellum (Light)' : 'Blueprint (Dark)'}
            </button>
            <button
              onClick={() => setFxMode(fxMode === 'default' ? 'lite' : 'default')}
              className="px-4 py-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--border-default)] shadow-sm font-medium text-sm"
            >
              FX Mode: {fxMode === 'default' ? 'Full Skeuomorphic' : 'Lite (Flat)'}
            </button>
          </div>
        </div>

        {/* 1. Radius Scale */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold border-b border-[var(--border-subtle)] pb-2">1. Radius Scale</h2>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
            {[
              { label: 'xs (4px)', radius: 'rounded-[var(--borderRadius-xs)]' },
              { label: 'sm (6px)', radius: 'rounded-[var(--borderRadius-sm)]' },
              { label: 'md (8px)', radius: 'rounded-[var(--borderRadius-md)]' },
              { label: 'lg (12px)', radius: 'rounded-[var(--borderRadius-lg)]' },
              { label: 'xl (16px)', radius: 'rounded-[var(--borderRadius-xl)]' },
              { label: 'pill', radius: 'rounded-[var(--borderRadius-pill)]' },
            ].map((item) => (
              <div key={item.label} className="p-4 bg-[var(--surface-panel)] border border-[var(--border-default)] flex flex-col items-center gap-2 shadow-sm">
                <div className={`w-16 h-16 bg-[var(--accent-primary-subtle)] border border-[var(--accent-primary-default)] ${item.radius} flex items-center justify-center font-mono text-xs text-[var(--accent-primary-default)]`}>
                  Box
                </div>
                <span className="text-xs font-medium">{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Elevation Stack (0-4) */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold border-b border-[var(--border-subtle)] pb-2">2. Elevation Stack (0–4)</h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {[
              { level: 'Elevation 0 (Flat)', style: { boxShadow: 'var(--elevation-0)' } },
              { level: 'Elevation 1 (Keys)', style: { boxShadow: 'var(--elevation-1)' } },
              { level: 'Elevation 2 (Panels)', style: { boxShadow: 'var(--elevation-2)' } },
              { level: 'Elevation 3 (Toolbars)', style: { boxShadow: 'var(--elevation-3)' } },
              { level: 'Elevation 4 (Dialogs)', style: { boxShadow: 'var(--elevation-4)' } },
            ].map((item, idx) => (
              <div
                key={item.level}
                style={item.style}
                className="p-6 bg-[var(--surface-raised)] border border-[var(--border-default)] rounded-[var(--borderRadius-lg)] flex flex-col items-center justify-center text-center gap-2"
              >
                <span className="font-mono font-bold text-sm">e{idx}</span>
                <span className="text-xs text-[var(--text-muted)]">{item.level}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Engineering Primitives (Key, Lcd, Led, Plate, Bezel) */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold border-b border-[var(--border-subtle)] pb-2">3. Shell Chrome Primitives</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-[var(--surface-raised)] border border-[var(--border-default)] rounded-[var(--borderRadius-lg)] flex flex-col gap-4">
              <span className="text-xs font-semibold text-[var(--text-muted)]">Raised Keys & Active Lamp</span>
              <div className="flex items-center gap-4">
                <Key active={activeKey} onClick={() => setActiveKey(!activeKey)}>
                  Tool Key
                </Key>
                <Key>Standard Key</Key>
              </div>
            </div>

            <div className="p-6 bg-[var(--surface-raised)] border border-[var(--border-default)] rounded-[var(--borderRadius-lg)] flex flex-col gap-4">
              <span className="text-xs font-semibold text-[var(--text-muted)]">LCD Well & Plate</span>
              <div className="flex items-center gap-4">
                <Lcd value="100%" label="Zoom" />
                <Plate>Workbench Mode</Plate>
              </div>
            </div>

            <div className="p-6 bg-[var(--surface-raised)] border border-[var(--border-default)] rounded-[var(--borderRadius-lg)] flex flex-col gap-4">
              <span className="text-xs font-semibold text-[var(--text-muted)]">Status LEDs</span>
              <div className="flex items-center gap-4">
                <Led status="ok" label="OK" />
                <Led status="warn" label="Unsaved" />
                <Led status="error" label="Error" />
              </div>
            </div>
          </div>

          <div className="mt-4">
            <Bezel>
              <span className="text-xs font-mono font-bold">Bezel Container (e3)</span>
              <Key active>Active Lamp</Key>
              <Lcd value="7 Elements" label="Count" />
            </Bezel>
          </div>
        </section>
      </div>
    </div>
  );
};

export default MaterialGallery;

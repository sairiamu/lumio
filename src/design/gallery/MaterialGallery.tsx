import React, { useState } from 'react';

export const MaterialGallery: React.FC = () => {
  if (!import.meta.env.DEV) {
    return null;
  }

  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [fxMode, setFxMode] = useState<'default' | 'lite'>('default');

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
              { label: 'full', radius: 'rounded-[var(--borderRadius-full)]' },
            ].map((item) => (
              <div key={item.label} className="p-4 bg-[var(--surface-panel)] border border-[var(--border-default)] flex flex-col items-center gap-2 shadow-sm">
                <div className={`w-16 h-16 bg-[var(--accent-blue-subtle)] border border-[var(--accent-blue-default)] ${item.radius} flex items-center justify-center font-mono text-xs text-[var(--accent-blue-default)]`}>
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

        {/* 3. Material Instruments & States */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold border-b border-[var(--border-subtle)] pb-2">3. Material Instruments & States</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Key Rest */}
            <div className="p-6 bg-[var(--surface-raised)] border border-[var(--border-default)] rounded-[var(--borderRadius-lg)] flex flex-col items-center gap-3">
              <span className="text-xs font-semibold text-[var(--text-muted)]">Key (Rest)</span>
              <button
                style={{ boxShadow: 'var(--instrument-key)' }}
                className="px-6 py-3 bg-[var(--surface-raised)] rounded-[var(--borderRadius-sm)] font-medium text-sm border border-[var(--border-default)] active:translate-y-px"
              >
                Physical Key
              </button>
            </div>

            {/* Key Pressed */}
            <div className="p-6 bg-[var(--surface-raised)] border border-[var(--border-default)] rounded-[var(--borderRadius-lg)] flex flex-col items-center gap-3">
              <span className="text-xs font-semibold text-[var(--text-muted)]">Key (Pressed)</span>
              <button
                style={{ boxShadow: 'var(--instrument-key-pressed)' }}
                className="px-6 py-3 bg-[var(--surface-inset)] rounded-[var(--borderRadius-sm)] font-medium text-sm border border-[var(--border-default)] translate-y-px"
              >
                Pressed Key
              </button>
            </div>

            {/* Inset Well */}
            <div className="p-6 bg-[var(--surface-raised)] border border-[var(--border-default)] rounded-[var(--borderRadius-lg)] flex flex-col items-center gap-3">
              <span className="text-xs font-semibold text-[var(--text-muted)]">Input Well</span>
              <div
                style={{ boxShadow: 'var(--instrument-well)' }}
                className="w-full px-4 py-2 bg-[var(--surface-inset)] border border-[var(--border-subtle)] rounded-[var(--borderRadius-sm)] text-xs font-mono text-[var(--text-secondary)]"
              >
                Input Well Well
              </div>
            </div>

            {/* Bezel */}
            <div className="p-6 bg-[var(--surface-raised)] border border-[var(--border-default)] rounded-[var(--borderRadius-lg)] flex flex-col items-center gap-3">
              <span className="text-xs font-semibold text-[var(--text-muted)]">Bezel Frame</span>
              <div
                style={{ boxShadow: 'var(--instrument-bezel)' }}
                className="w-full p-3 bg-[var(--surface-panel)] border border-[var(--border-default)] rounded-[var(--borderRadius-md)] text-xs text-center font-mono"
              >
                Bezel Container
              </div>
            </div>
          </div>
        </section>

        {/* 4. LCD & LEDs */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold border-b border-[var(--border-subtle)] pb-2">4. LCD Display & LEDs</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* LCD Screen */}
            <div className="p-6 bg-[var(--surface-raised)] border border-[var(--border-default)] rounded-[var(--borderRadius-lg)] flex flex-col gap-4">
              <span className="text-xs font-semibold text-[var(--text-muted)]">Instrument LCD Panel</span>
              <div
                style={{
                  backgroundColor: 'var(--instrument-lcd-bg)',
                  boxShadow: 'var(--instrument-lcd-shadow)',
                  color: 'var(--instrument-lcd-fg)',
                }}
                className="p-4 rounded-[var(--borderRadius-sm)] border border-white/10 font-mono text-xl tracking-widest text-center"
              >
                125.40 MHz
              </div>
            </div>

            {/* LEDs */}
            <div className="p-6 bg-[var(--surface-raised)] border border-[var(--border-default)] rounded-[var(--borderRadius-lg)] flex flex-col gap-4">
              <span className="text-xs font-semibold text-[var(--text-muted)]">Status LEDs</span>
              <div className="flex items-center justify-around py-2">
                {[
                  { label: 'Off', color: 'var(--instrument-led-off)' },
                  { label: 'Blue', color: 'var(--instrument-led-blue)' },
                  { label: 'Yellow', color: 'var(--instrument-led-yellow)' },
                  { label: 'OK', color: 'var(--instrument-led-ok)' },
                  { label: 'Warn', color: 'var(--instrument-led-warn)' },
                  { label: 'Error', color: 'var(--instrument-led-error)' },
                ].map((led) => (
                  <div key={led.label} className="flex flex-col items-center gap-1">
                    <div
                      style={{ backgroundColor: led.color }}
                      className="w-4 h-4 rounded-full shadow-[0_0_8px_currentColor] border border-white/20"
                    />
                    <span className="text-[10px] text-[var(--text-muted)]">{led.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default MaterialGallery;

import React from 'react';
import { X, Sun, Moon } from 'lucide-react';
import { useCanvasStore } from '../../store/canvasStore';
import { useUiStore } from '../../store/uiStore';
import { themes, Theme, ThemeName } from '../../themes/themes';

const ThemeOption: React.FC<{ theme: Theme; isSelected: boolean; onSelect: (id: ThemeName) => void }> = ({
  theme,
  isSelected,
  onSelect
}) => {
  const Icon = theme.id === 'light' ? Sun : Moon;

  return (
    <button
      onClick={() => onSelect(theme.id)}
      className={`
        flex-1 flex flex-col items-center gap-3 p-6 rounded-2xl transition-all duration-200 group
        border-2
        ${isSelected
          ? 'bg-[var(--surface-raised)] border-[var(--border-focus)] shadow-[var(--elevation-1)]'
          : 'bg-[var(--surface-inset)] border-[var(--border-default)] hover:bg-[var(--surface-raised)]'}
      `}
    >
      <div
        className={`p-4 rounded-full transition-colors ${isSelected ? 'bg-[var(--accent-primary-default)] text-[var(--text-on-accent)]' : 'bg-[var(--surface-raised)] text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'}`}
      >
        <Icon className="w-8 h-8" />
      </div>

      <div className="flex flex-col items-center gap-1">
        <span className={`font-sora font-bold text-sm ${isSelected ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}`}>
          {theme.name.toUpperCase()}
        </span>
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: theme.colors.accent }} />
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: theme.colors.clay1 }} />
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: theme.colors.clay2 }} />
        </div>
      </div>
    </button>
  );
};

export const ThemePicker: React.FC = () => {
  const { currentTheme, setTheme } = useCanvasStore();
  const isThemePickerOpen = useUiStore((s) => s.isThemePickerOpen);
  const setThemePickerOpen = useUiStore((s) => s.setThemePickerOpen);

  if (!isThemePickerOpen) return null;

  const darkTheme = themes.find(t => t.id === 'dark')!;
  const lightTheme = themes.find(t => t.id === 'light')!;

  return (
    <div className="fixed top-12 right-16 z-[60] animate-in fade-in slide-in-from-top-2 duration-200">
      <div className="w-[380px] rounded-2xl shadow-[var(--elevation-3)] flex flex-col overflow-hidden border border-[var(--border-control)] bg-[var(--surface-panel)] text-[var(--text-primary)]">
        {/* Header */}
        <div className="px-6 py-5 flex items-center justify-between border-b border-[var(--border-default)] bg-[var(--surface-raised)]">
          <h3 className="font-sora font-bold text-sm tracking-widest text-[var(--text-primary)]">APPEARANCE</h3>
          <button
            onClick={() => setThemePickerOpen(false)}
            aria-label="Close theme picker"
            className="p-2 hover:bg-[var(--surface-inset)] rounded-xl transition-colors text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex gap-4">
          <ThemeOption
            theme={lightTheme}
            isSelected={currentTheme === 'light'}
            onSelect={setTheme}
          />
          <ThemeOption
            theme={darkTheme}
            isSelected={currentTheme === 'dark'}
            onSelect={setTheme}
          />
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[var(--surface-raised)] border-t border-[var(--border-default)] flex items-center justify-center">
          <span className="text-[11px] text-[var(--text-muted)] uppercase tracking-widest font-medium">
            System Preference Integrated
          </span>
        </div>
      </div>
    </div>
  );
};

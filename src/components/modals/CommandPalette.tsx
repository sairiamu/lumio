import { useState, useEffect, useRef, useMemo } from 'react';
import { Search, X } from 'lucide-react';
import { useCanvasStore } from '../../store/canvasStore';
import { useCommandList } from '../../data/commands';
import { Kbd, Plate } from '../../design/primitives';
import { useUiStore } from '../../store/uiStore';

export const CommandPalette = () => {
  const isCommandPaletteOpen = useUiStore((s) => s.isCommandPaletteOpen);
  const toggleCommandPalette = useUiStore((s) => s.toggleCommandPalette);
  const commands = useCommandList();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredCommands = useMemo(() => {
    if (!query) return commands;
    const q = query.toLowerCase();
    return commands.filter(cmd =>
      cmd.label.toLowerCase().includes(q) ||
      cmd.description?.toLowerCase().includes(q)
    );
  }, [query, commands]);

  const groupedResults = useMemo(() => {
    const categories = ['file', 'edit', 'canvas', 'shape', 'view'] as const;
    return categories.map(cat => ({
      category: cat,
      commands: filteredCommands.filter(c => c.category === cat)
    })).filter(g => g.commands.length > 0);
  }, [filteredCommands]);

  const flatResults = useMemo(() =>
    groupedResults.flatMap(g => g.commands),
    [groupedResults]
  );

  useEffect(() => {
    const el = document.getElementById(`cmd-item-${selectedIndex}`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isCommandPaletteOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % flatResults.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + flatResults.length) % flatResults.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (flatResults[selectedIndex]) {
          flatResults[selectedIndex].action();
          toggleCommandPalette();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCommandPaletteOpen, flatResults, selectedIndex, toggleCommandPalette]);

  if (!isCommandPaletteOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[999] flex items-start justify-center pt-[15vh] bg-[var(--surface-overlay)]"
      onClick={() => toggleCommandPalette()}
    >
      <div
        className="w-[560px] max-h-[min(60vh,400px)] bg-[var(--surface-panel)] border border-[var(--border-default)] rounded-[var(--borderRadius-xl)] shadow-[var(--elevation-4)] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center px-4 py-3.5 border-b border-[var(--border-default)] sticky top-0 z-10 bg-[var(--surface-panel)]">
          <Search className="w-4 h-4 text-[var(--text-muted)] mr-3" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search commands (Ctrl+K)..."
            className="flex-1 bg-transparent border-none outline-none text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] font-medium"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
          />
          <button type="button" aria-label="Close command palette" onClick={toggleCommandPalette} className="ml-3 rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-2 custom-scrollbar scroll-pt-8 bg-[var(--surface-panel)]">
          {groupedResults.length > 0 ? (
            groupedResults.map((group) => (
              <div key={group.category}>
                <div className="px-4 py-1.5 text-[9px] font-bold uppercase tracking-wider text-[var(--text-muted)] bg-[var(--surface-raised)] sticky top-0 z-10 border-y border-[var(--border-subtle)] font-mono">
                  {group.category}
                </div>
                {group.commands.map((cmd) => {
                  const flatIndex = flatResults.indexOf(cmd);
                  const isSelected = flatIndex === selectedIndex;
                  return (
                    <div
                      key={cmd.id}
                      id={`cmd-item-${flatIndex}`}
                      className={`flex items-center px-4 py-2.5 cursor-pointer transition-colors relative ${
                        isSelected
                          ? 'bg-[var(--accent-primary-subtle)] text-[var(--text-primary)] border-l-2 border-[var(--accent-primary-default)]'
                          : 'hover:bg-[var(--surface-raised)] border-l-2 border-transparent text-[var(--text-secondary)]'
                      }`}
                      onClick={() => {
                        cmd.action();
                        toggleCommandPalette();
                      }}
                      onMouseEnter={() => setSelectedIndex(flatIndex)}
                    >
                      {isSelected && (
                        <span className="absolute left-1.5 w-1.5 h-1.5 rounded-full bg-[var(--accent-secondary-default)] shadow-[0_0_6px_var(--accent-secondary-default)]" />
                      )}
                      <cmd.icon className={`w-4 h-4 mr-3 shrink-0 ${isSelected ? 'text-[var(--accent-primary-default)]' : 'text-[var(--text-muted)]'}`} />
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] font-semibold text-[var(--text-primary)] line-clamp-2" title={cmd.label}>
                          {cmd.label}
                        </div>
                        {cmd.description && <div className="text-[10px] text-[var(--text-muted)] line-clamp-1">{cmd.description}</div>}
                      </div>
                      {cmd.shortcut && (
                        <Kbd className="ml-4 shrink-0 text-[10px]">
                          {cmd.shortcut}
                        </Kbd>
                      )}
                    </div>
                  );
                })}
              </div>
            ))
          ) : (
            <div className="px-4 py-12 text-center text-[var(--text-muted)] text-[11px] font-mono">
              No commands found for "{query}"
            </div>
          )}
        </div>

        <div className="px-4 py-2 border-t border-[var(--border-default)] bg-[var(--surface-raised)] flex items-center justify-between text-[10px] text-[var(--text-muted)]">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1"><Kbd>↑↓</Kbd> Navigate</span>
            <span className="flex items-center gap-1"><Kbd>Enter</Kbd> Select</span>
          </div>
          <span className="flex items-center gap-1"><Kbd>Esc</Kbd> Close</span>
        </div>
      </div>
    </div>
  );
};

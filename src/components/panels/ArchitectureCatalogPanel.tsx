import React, { useState, useMemo } from 'react';
import * as Lucide from 'lucide-react';
import { useCanvasStore } from '../../store/canvasStore';
import { catalogRegistry } from '../../data/architectureCatalog';
import { CatalogItem } from '../../types/catalog';
import { useUiStore } from '../../store/uiStore';
import { CatalogIcon } from '../icons/CatalogIcon';

export const ArchitectureCatalogPanel: React.FC = () => {
  const {
    setIsArchitectureCatalogOpen,
    setCurrentTool,
    setPendingCatalogItemId,
    setPendingNodeType,
    setPendingNodeTitle,
    setPendingNodeSemantic,
    setIsShapeLibraryOpen,
  } = useCanvasStore();
  const isArchitectureCatalogOpen = useUiStore((s) => s.isArchitectureCatalogOpen);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedProvider, setSelectedProvider] = useState('all');

  const categories = useMemo(() => {
    const cats = new Set(catalogRegistry.getAllItems().map(item => item.category));
    return Array.from(cats);
  }, []);

  const filteredItems = useMemo(() => {
    return catalogRegistry.getAllItems().filter(item => {
      const matchesSearch = item.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            item.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCategory = !selectedCategory || item.category === selectedCategory;
      const providerId = item.id.startsWith('cloud_') ? item.id.split('_')[1] : 'core';
      const matchesProvider = selectedProvider === 'all' || providerId === selectedProvider;
      return matchesSearch && matchesCategory && matchesProvider;
    });
  }, [searchQuery, selectedCategory, selectedProvider]);

  if (!isArchitectureCatalogOpen) return null;

  const handleItemSelect = (item: CatalogItem) => {
    setPendingCatalogItemId(item.id);
    setPendingNodeType(item.icon);
    setPendingNodeTitle(item.displayName);
    setPendingNodeSemantic(item.defaultSemantic);
    setCurrentTool('place');
    setIsArchitectureCatalogOpen(false);
    setIsShapeLibraryOpen(false);
  };

  return (
    <div className="h-full w-[320px] shrink-0 flex flex-col overflow-hidden animate-in fade-in slide-in-from-left-4 duration-200 bg-[var(--surface-panel)] border-r border-[var(--border-control)] text-[var(--text-primary)]">
      {/* Header */}
      <div className="p-4 border-b border-[var(--border-default)] flex items-center justify-between bg-[var(--surface-raised)]">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-[var(--accent-primary-subtle)] text-[var(--accent-primary-default)]">
            <Lucide.Cpu size={16} />
          </div>
          <h2 className="text-[var(--text-primary)] font-black text-[11px] tracking-[0.2em] uppercase">Architecture Catalog</h2>
        </div>
        <button
          onClick={() => setIsArchitectureCatalogOpen(false)}
          className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors focus-visible:ring-2 focus-visible:ring-[var(--accent-primary-default)]"
        >
          <Lucide.X size={16} />
        </button>
      </div>

      {/* Search & Filter */}
      <div className="p-4 flex flex-col gap-3 bg-[var(--surface-raised)] border-b border-[var(--border-default)]">
        <div className="flex gap-1 overflow-x-auto" aria-label="Filter by provider">
          {[['all', 'All'], ['core', 'Core'], ['aws', 'AWS'], ['azure', 'Azure'], ['gcp', 'Google']].map(([id, label]) => (
            <button key={id} type="button" aria-pressed={selectedProvider === id} onClick={() => setSelectedProvider(id)} className={`px-2.5 py-1 rounded-[var(--borderRadius-xs)] text-[9px] font-bold whitespace-nowrap ${selectedProvider === id ? 'bg-[var(--accent-primary-default)] text-[var(--text-on-accent)]' : 'bg-[var(--surface-panel)] text-[var(--text-secondary)] hover:bg-[var(--surface-inset)]'}`}>
              {label}
            </button>
          ))}
        </div>
        <div className="relative">
          <Lucide.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={14} />
          <input
            type="text"
            placeholder="Search technologies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[var(--surface-inset)] border border-[var(--border-control)] rounded-xl py-2 pl-10 pr-4 text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary-default)] focus-visible:ring-2 focus-visible:ring-[var(--accent-primary-default)] transition-all"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
              !selectedCategory ? 'bg-[var(--accent-primary-default)] text-[var(--text-on-accent)]' : 'bg-[var(--surface-panel)] text-[var(--text-secondary)] hover:bg-[var(--surface-inset)]'
            }`}
          >
            All
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                selectedCategory === cat ? 'bg-[var(--accent-primary-default)] text-[var(--text-on-accent)]' : 'bg-[var(--surface-panel)] text-[var(--text-secondary)] hover:bg-[var(--surface-inset)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 bg-[var(--surface-canvas)]">
        <div className="grid grid-cols-1 gap-3">
          {filteredItems.map((item) => {
            return (
              <button
                key={item.id}
                onClick={() => handleItemSelect(item)}
                className="group flex items-start gap-4 p-3 rounded-xl transition-all hover:bg-[var(--surface-raised)] border border-[var(--border-default)] hover:border-[var(--accent-primary-default)] text-left active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[var(--accent-primary-default)]"
              >
                <div className="shrink-0 w-10 h-10 rounded-lg flex items-center justify-center bg-[var(--accent-primary-subtle)] text-[var(--accent-primary-default)]">
                  <CatalogIcon icon={item.icon} size={20} />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[12px] font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary-default)] transition-colors">
                    {item.displayName}
                  </span>
                  <span className="text-[10px] text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                    {item.description}
                  </span>
                  <div className="flex gap-1 mt-1.5">
                    {item.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="text-[8px] px-1.5 py-0.5 rounded bg-[var(--surface-inset)] text-[var(--text-muted)] font-medium">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {filteredItems.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-[var(--text-muted)] py-20">
            <Lucide.SearchX size={32} className="mb-3" />
            <p className="text-[11px] font-bold uppercase tracking-widest">No matches found</p>
          </div>
        )}
      </div>
    </div>
  );
};

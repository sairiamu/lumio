import React, { useState, useMemo, useRef } from 'react';
import * as Lucide from 'lucide-react';
import { useCanvasStore } from '../../store/canvasStore';
import { SHAPE_LIBRARY } from '../../data/shapeLibrary';
import { ShapeLibraryItem } from '../../types';
import { Plate, Lcd, Key, Bezel } from '../../design/primitives';
import { useUiStore } from '../../store/uiStore';

export const ShapeLibrary: React.FC = () => {
  const {
    setIsShapeLibraryOpen,
    setCurrentTool,
    setPendingNodeType,
    setPendingNodeTitle,
    setPendingNodeSemantic,
    setPendingCatalogItemId,
    setIsArchitectureCatalogOpen,
  } = useCanvasStore();
  const isShapeLibraryOpen = useUiStore((s) => s.isShapeLibraryOpen);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const totalShapes = useMemo(() => {
    return SHAPE_LIBRARY.reduce((acc, cat) => acc + cat.shapes.length, 0);
  }, []);

  const filteredCategories = useMemo(() => {
    let result = SHAPE_LIBRARY;

    if (selectedCategoryId) {
      result = result.filter(cat => cat.id === selectedCategoryId);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.map(cat => ({
        ...cat,
        shapes: cat.shapes.filter(shape =>
          shape.label.toLowerCase().includes(query) ||
          cat.label.toLowerCase().includes(query)
        )
      })).filter(cat => cat.shapes.length > 0);
    }

    return result;
  }, [searchQuery, selectedCategoryId]);

  const searchResultsCount = useMemo(() => {
    return filteredCategories.reduce((acc, cat) => acc + cat.shapes.length, 0);
  }, [filteredCategories]);

  if (!isShapeLibraryOpen) return null;

  const handleShapeSelect = (shape: ShapeLibraryItem) => {
    const isBasicShape = shape.shapeType === 'basic-shape';
    setPendingNodeType(isBasicShape ? shape.id : shape.lucideIcon);
    setPendingNodeTitle(shape.label);
    setPendingNodeSemantic(shape.defaultSemantic || { category: 'generic', metadata: {} });
    setPendingCatalogItemId(null);
    setCurrentTool(isBasicShape ? 'basic-shape' : 'place');
    setIsShapeLibraryOpen(false);
    setIsArchitectureCatalogOpen(false);
  };

  const handleCategoryClick = (id: string) => {
    if (selectedCategoryId === id) {
      setSelectedCategoryId(null);
    } else {
      setSelectedCategoryId(id);
    }
  };

  return (
    <div
      className="h-full w-[300px] shrink-0 flex flex-col overflow-hidden animate-in fade-in slide-in-from-left-4 duration-200 bg-[var(--surface-panel)] border-r border-[var(--border-control)] text-[var(--text-primary)] nowheel nopan nodrag"
    >
      {/* Header */}
      <div className="p-3 border-b border-[var(--border-default)] flex items-center justify-between bg-[var(--surface-raised)]">
        <div className="flex items-center gap-2">
          <Plate>Shape Library</Plate>
          <Lcd value={totalShapes} />
        </div>
        <button
          onClick={() => setIsShapeLibraryOpen(false)}
          className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors p-1"
        >
          <Lucide.X size={14} />
        </button>
      </div>

      {/* Search Bar */}
      <div className="p-2 border-b border-[var(--border-default)] bg-[var(--surface-raised)]">
        <div className="relative">
          <Lucide.Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={12} />
          <input
            type="text"
            placeholder="Search shapes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[var(--surface-inset)] border border-[var(--border-control)] rounded-[var(--borderRadius-sm)] py-1.5 pl-8 pr-2 text-[11px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)] transition-all"
          />
        </div>
        {searchQuery && (
          <div className="mt-1 px-1 text-[9px] text-[var(--text-muted)] italic">
            {searchResultsCount} results for '{searchQuery}'
          </div>
        )}
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Category Sidebar */}
        <div className="w-[44px] hover:w-[140px] transition-all duration-300 border-r border-[var(--border-default)] bg-[var(--surface-raised)] overflow-y-auto custom-scrollbar p-1.5 flex flex-col gap-1 z-20 group/sidebar">
          <Key
            active={!selectedCategoryId}
            onClick={() => setSelectedCategoryId(null)}
            className="justify-start gap-3 p-2 w-full text-left"
          >
            <Lucide.LayoutGrid size={16} className="shrink-0" />
            <span className="text-[10px] font-medium truncate opacity-0 group-hover/sidebar:opacity-100 transition-opacity">All</span>
          </Key>

          <div className="my-1 border-t border-[var(--border-subtle)]" />

          {SHAPE_LIBRARY.map((category) => {
            const Icon = (Lucide as any)[category.icon] || Lucide.Box;
            const active = selectedCategoryId === category.id;
            return (
              <Key
                key={category.id}
                active={active}
                onClick={() => handleCategoryClick(category.id)}
                title={category.label}
                className="justify-start gap-3 p-2 w-full text-left"
              >
                <Icon size={16} className="shrink-0" />
                <span className="text-[10px] font-medium truncate opacity-0 group-hover/sidebar:opacity-100 transition-opacity">{category.label}</span>
              </Key>
            );
          })}
        </div>

        {/* Shapes Grid */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto custom-scrollbar p-2 bg-[var(--surface-canvas)]"
        >
          <div className="flex flex-col gap-4">
            {filteredCategories.map((category) => (
              <div key={category.id} className="flex flex-col gap-2">
                <div className="sticky top-0 z-10 flex items-center justify-between bg-[var(--surface-raised)] py-1.5 px-2 -mx-2 border-y border-[var(--border-default)] shadow-xs">
                  <span className="text-[9px] font-bold text-[var(--text-muted)] tracking-wider uppercase font-mono">
                    {category.label}
                  </span>
                  <span className="text-[9px] text-[var(--text-primary)] font-bold bg-[var(--surface-inset)] px-1.5 rounded-[var(--borderRadius-xs)] border border-[var(--border-subtle)]">
                    {category.shapes.length}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 justify-items-center">
                  {category.shapes.map((shape) => {
                    const Icon = (Lucide as any)[shape.lucideIcon] || Lucide.Box;
                    return (
                      <button
                        key={shape.id}
                        onClick={() => handleShapeSelect(shape)}
                        title={shape.label}
                        className="group flex flex-col items-center justify-center gap-1 w-[52px] h-[52px] rounded-[var(--borderRadius-lg)] transition-all bg-[var(--surface-raised)] hover:bg-[var(--surface-panel)] active:translate-y-px border border-[var(--border-control)] hover:border-[var(--border-focus)] shadow-[var(--elevation-1)] active:shadow-[var(--elevation-0)]"
                      >
                        <div className="text-[var(--text-secondary)] group-hover:text-[var(--accent-primary-default)] transition-colors">
                          <Icon size={22} />
                        </div>
                        <span className="text-[9px] text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors truncate w-full text-center px-0.5 font-medium">
                          {shape.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {filteredCategories.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-[var(--text-muted)] py-20">
                <Lucide.SearchX size={24} className="mb-2 opacity-40" />
                <p className="text-[10px] font-mono uppercase tracking-wider">No shapes found</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

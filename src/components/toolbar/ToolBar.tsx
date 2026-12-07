import React from 'react';
import {
  MousePointer2,
  Square,
  Circle,
  Diamond,
  Type,
  CreditCard,
  Pencil,
  Eraser,
  Download,
  LayoutGrid,
  Layout,
  Cpu,
  ShieldCheck
} from 'lucide-react';
import { useCanvasStore } from '../../store/canvasStore';
import { ToolButton } from './ToolButton';
import { ToolType } from '../../types';
import { useUiStore } from '../../store/uiStore';

export const ToolBar: React.FC = () => {
  const {
    setCurrentTool,
    setExportModalOpen,
    setIsShapeLibraryOpen,
    setIsArchitectureCatalogOpen,
    setTemplateModalOpen,
    openArchitectureValidation,
  } = useCanvasStore();
  const currentTool = useUiStore((s) => s.currentTool);
  const isExportModalOpen = useUiStore((s) => s.isExportModalOpen);
  const isShapeLibraryOpen = useUiStore((s) => s.isShapeLibraryOpen);
  const isArchitectureCatalogOpen = useUiStore((s) => s.isArchitectureCatalogOpen);
  const isTemplateModalOpen = useUiStore((s) => s.isTemplateModalOpen);
  const isArchitectureValidationModalOpen = useUiStore((s) => s.isArchitectureValidationModalOpen);

  const tools: { type: ToolType; icon: any; label: string; shortcut: string }[] = [
    { type: 'select', icon: MousePointer2, label: 'Select', shortcut: 'V' },
    { type: 'rect', icon: Square, label: 'Rectangle', shortcut: 'R' },
    { type: 'circle', icon: Circle, label: 'Circle', shortcut: 'C' },
    { type: 'diamond', icon: Diamond, label: 'Diamond', shortcut: 'D' },
    { type: 'text', icon: Type, label: 'Text', shortcut: 'T' },
    { type: 'card', icon: CreditCard, label: 'Card', shortcut: 'K' },
    { type: 'draw', icon: Pencil, label: 'Draw', shortcut: 'P' },
    { type: 'eraser', icon: Eraser, label: 'Eraser', shortcut: 'E' },
  ];

  return (
    <div className="w-full h-full bg-[var(--surface-panel)] border-r border-[var(--border-default)] flex flex-col items-center py-3 gap-2 select-none nowheel nopan nodrag overflow-y-auto overscroll-contain custom-scrollbar">
      <div className="flex-1 flex flex-col gap-1.5 items-center w-full">
        {/* Drawing & Selection Tools Group */}
        <div className="flex flex-col gap-1 items-center w-full">
          {tools.map((tool) => (
            <ToolButton
              key={tool.type}
              icon={tool.icon}
              label={tool.label}
              shortcut={tool.shortcut}
              isActive={currentTool === tool.type}
              onClick={() => {
                setCurrentTool(tool.type);
                setIsShapeLibraryOpen(false);
                setIsArchitectureCatalogOpen(false);
              }}
            />
          ))}
        </div>

        <div className="h-px bg-[var(--border-subtle)] w-6 my-1" />

        {/* Engineering Components & Catalog Group */}
        <div className="flex flex-col gap-1 items-center w-full">
          <ToolButton
            icon={LayoutGrid}
            label="Shape Library"
            shortcut="L"
            isActive={isShapeLibraryOpen}
            onClick={() => {
              setIsShapeLibraryOpen(!isShapeLibraryOpen);
              setIsArchitectureCatalogOpen(false);
            }}
          />
          <ToolButton
            icon={Cpu}
            label="Architecture Catalog"
            shortcut="A"
            isActive={isArchitectureCatalogOpen}
            onClick={() => {
              setIsArchitectureCatalogOpen(!isArchitectureCatalogOpen);
              setIsShapeLibraryOpen(false);
            }}
          />
          <ToolButton
            icon={ShieldCheck}
            label="Architecture Guard"
            shortcut="Ctrl+Alt+G"
            isActive={isArchitectureValidationModalOpen}
            onClick={openArchitectureValidation}
          />
        </div>
      </div>

      {/* Utilities Group */}
      <div className="pt-2 border-t border-[var(--border-subtle)] w-full flex flex-col items-center gap-1">
        <ToolButton
          icon={Layout}
          label="Templates"
          shortcut="Ctrl+Shift+T"
          isActive={isTemplateModalOpen}
          onClick={() => setTemplateModalOpen(true)}
        />
        <ToolButton
          icon={Download}
          label="Export"
          shortcut="Ctrl+E"
          isActive={isExportModalOpen}
          onClick={() => setExportModalOpen(true)}
        />
      </div>
    </div>
  );
};

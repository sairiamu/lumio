import React from 'react';
import { DiagramCanvas } from './DiagramCanvas';
import { FreehandCanvas } from './FreehandCanvas';
import { CanvasControls } from './CanvasControls';
import { AlignmentGuides } from './AlignmentGuides';
import { NodeSearch } from './NodeSearch';
import { ExportModal } from '../modals/ExportModal';
import { ShapeLibrary } from '../panels/ShapeLibrary';
import { ArchitectureCatalogPanel } from '../panels/ArchitectureCatalogPanel';
import { ArchitectureValidationPanel } from '../panels/ArchitectureValidationPanel';
import { useCanvasStore } from '../../store/canvasStore';

export const CanvasWrapper: React.FC = () => {
  const { canvasMode } = useCanvasStore();

  return (
    <div className="w-full h-full relative bg-canvas">
      {/* The diagram canvas is always present */}
      <DiagramCanvas />

      {/* The freehand canvas sits on top */}
      <FreehandCanvas active={canvasMode === 'freehand'} />

      <AlignmentGuides />

      <NodeSearch />

      <CanvasControls />

      <ShapeLibrary />
      <ArchitectureCatalogPanel />
      <ArchitectureValidationPanel />

      <ExportModal />
    </div>
  );
};

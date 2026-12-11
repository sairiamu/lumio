import React from 'react';
import { DiagramCanvas } from './DiagramCanvas';
import { FreehandCanvas } from './FreehandCanvas';
import { CanvasControls } from './CanvasControls';
import { AlignmentGuides } from './AlignmentGuides';
import { NodeSearch } from './NodeSearch';
import { ExportModal } from '../modals/ExportModal';
import { ArchitectureValidationPanel } from '../panels/ArchitectureValidationPanel';
import { FlowPlayback } from '../presentation/FlowPlayback';
import { useCanvasStore } from '../../store/canvasStore';
import { FlowPresentation, getPresentationBackground } from '../presentation/FlowPresentation';
import '../presentation/presentation.css';

export const CanvasWrapper: React.FC = () => {
  const { canvasMode, isPresenting } = useCanvasStore();

  return (
    <div className="w-full h-full relative bg-canvas" style={isPresenting ? { backgroundColor: getPresentationBackground((useCanvasStore.getState().presentationLayout?.background.preset ?? 'white'), useCanvasStore.getState().presentationLayout?.background.customColor) } : undefined}>
      {/* The diagram canvas is always present */}
      <DiagramCanvas />

      {/* The freehand canvas sits on top */}
      {!isPresenting && <FreehandCanvas active={canvasMode === 'freehand'} />}

      <FlowPresentation />

      {!isPresenting && <AlignmentGuides />}

      {!isPresenting && <NodeSearch />}

      {!isPresenting && <CanvasControls />}
      <FlowPlayback />

      {!isPresenting && <ArchitectureValidationPanel />}

      {!isPresenting && <ExportModal />}
    </div>
  );
};

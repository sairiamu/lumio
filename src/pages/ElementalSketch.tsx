import React, { useEffect } from 'react';
import { CanvasWrapper } from '../components/canvas/CanvasWrapper';
import { PenToolbar } from '../components/toolbar/PenToolbar';
import { TemplateModal } from '../components/modals/TemplateModal';
import { PresentationSetupModal } from '../components/modals/PresentationSetupModal';
import { useCanvasStore } from '../store/canvasStore';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';

export const ElementalSketch: React.FC = () => {
  const {
    isPresentationMode,
    setHelpModalOpen
  } = useCanvasStore();

  useKeyboardShortcuts();

  useEffect(() => {
    const helpSeen = localStorage.getItem('lumio-help-seen');
    if (helpSeen !== 'true') {
      setHelpModalOpen(true);
    }
  }, [setHelpModalOpen]);

  return (
    <>
      <div className="w-full h-full relative overflow-hidden" style={{ backgroundColor: 'var(--canvas)' }}>
        <CanvasWrapper />
      </div>

      <TemplateModal />
      <PresentationSetupModal />
      {!isPresentationMode && <PenToolbar />}

      {/* Visual Debug Indicator */}
      {!isPresentationMode && (
        <div className="absolute top-12 left-20 bg-accent px-2 py-1 rounded text-white text-[10px] z-100 shadow-lg pointer-events-none">
          Lumio
        </div>
      )}
    </>
  );
};

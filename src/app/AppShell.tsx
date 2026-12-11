import React from 'react';
import './shell.css';
import { TitleBar } from '../components/shell/TitleBar';
import { StatusBar } from '../components/shell/StatusBar';
import { ToolBar } from '../components/toolbar/ToolBar';
import { PropertiesPanel } from '../components/panels/PropertiesPanel';
import { ShapeLibrary } from '../components/panels/ShapeLibrary';
import { ArchitectureCatalogPanel } from '../components/panels/ArchitectureCatalogPanel';
import { useCanvasStore } from '../store/canvasStore';
import { getPresentationBackground } from '../components/presentation/FlowPresentation';

export interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const { isPanelOpen, isPresenting, presentationLayout } = useCanvasStore();
  if (isPresenting) {
    const background = presentationLayout?.background ?? { preset: 'white' as const };
    return <div className="fixed inset-0 z-[9999] overflow-hidden flow-presentation-stage" style={{ backgroundColor: getPresentationBackground(background.preset, background.customColor) }}>{children}</div>;
  }

  return (
    <div className="lumio-shell">
      {/* Top Bar */}
      <div className="lumio-shell-topbar">
        <TitleBar />
      </div>

      {/* Main Body Grid */}
      <div className="lumio-shell-body">
        {/* Left Tool Rail */}
        <div className="lumio-shell-rail">
          <ToolBar />
        </div>

        <ShapeLibrary />
        <ArchitectureCatalogPanel />

        {/* Center Canvas Workspace */}
        <div className="lumio-shell-canvas">
          {children}
        </div>

        {/* Right Inspector Frame */}
        {isPanelOpen && (
          <div className="lumio-shell-inspector">
            <PropertiesPanel />
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="lumio-shell-statusbar">
        <StatusBar />
      </div>

      {/* Reserved Bottom Dock */}
      <div className="lumio-shell-bottom-dock" />
    </div>
  );
};

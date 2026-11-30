import React from 'react';
import './shell.css';
import { TitleBar } from '../components/shell/TitleBar';
import { StatusBar } from '../components/shell/StatusBar';
import { ToolBar } from '../components/toolbar/ToolBar';
import { PropertiesPanel } from '../components/panels/PropertiesPanel';
import { useCanvasStore } from '../store/canvasStore';

export interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const { isPresentationMode, isPanelOpen } = useCanvasStore();

  return (
    <div className="lumio-shell">
      {/* Top Bar */}
      {!isPresentationMode && (
        <div className="lumio-shell-topbar">
          <TitleBar />
        </div>
      )}

      {/* Main Body Grid */}
      <div className="lumio-shell-body">
        {/* Left Tool Rail */}
        {!isPresentationMode && (
          <div className="lumio-shell-rail">
            <ToolBar />
          </div>
        )}

        {/* Center Canvas Workspace */}
        <div className="lumio-shell-canvas">
          {children}
        </div>

        {/* Right Inspector Frame */}
        {!isPresentationMode && isPanelOpen && (
          <div className="lumio-shell-inspector">
            <PropertiesPanel />
          </div>
        )}
      </div>

      {/* Status Bar */}
      {!isPresentationMode && (
        <div className="lumio-shell-statusbar">
          <StatusBar />
        </div>
      )}

      {/* Reserved Bottom Dock */}
      <div className="lumio-shell-bottom-dock" />
    </div>
  );
};

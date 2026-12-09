import React, { useState, useRef, useEffect } from 'react';
import {
  FolderOpen,
  Save, Clock, ChevronDown, Layout, Search, Grid3X3, HelpCircle, RefreshCcw,
  Minus, Maximize2, Minimize2, X
} from 'lucide-react';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { useCanvasStore } from '../../store/canvasStore';
import { useUiStore } from '../../store/uiStore';
import { useFileIO } from '../../hooks/useFileIO';
import { useUpdater } from '../../hooks/useUpdater';
import { Key, Led } from '../../design/primitives';

const appWindow = getCurrentWindow();

export const TitleBar: React.FC = () => {
  const {
    projectName,
    isDirty,
    setHelpModalOpen,
    recentProjects,
    setTemplateModalOpen,
    toggleCommandPalette,
    toggleGrid,
    isGridEnabled
  } = useCanvasStore();
  const isHelpModalOpen = useUiStore((s) => s.isHelpModalOpen);
  const { saveProject, loadProject, saveAs } = useFileIO();
  const updater = useUpdater();
  const [isFileMenuOpen, setIsFileMenuOpen] = useState(false);
  const [isHelpMenuOpen, setIsHelpMenuOpen] = useState(false);
  const fileMenuRef = useRef<HTMLDivElement>(null);
  const helpMenuRef = useRef<HTMLDivElement>(null);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    appWindow.isMaximized().then(setIsMaximized);
    const unlisten = appWindow.onResized(() => {
      appWindow.isMaximized().then(setIsMaximized);
    });
    return () => {
      unlisten.then((f) => f());
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (fileMenuRef.current && !fileMenuRef.current.contains(event.target as Node)) {
        setIsFileMenuOpen(false);
      }
      if (helpMenuRef.current && !helpMenuRef.current.contains(event.target as Node)) {
        setIsHelpMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMinimize = async () => {
    try {
      await appWindow.minimize();
    } catch (e) {
      console.error('Minimize failed:', e);
    }
  };

  const handleMaximize = async () => {
    try {
      await appWindow.toggleMaximize();
    } catch (e) {
      console.error('Maximize failed:', e);
    }
  };

  const handleClose = async () => {
    try {
      const dirty = useCanvasStore.getState().isDirty;
      if (dirty) {
        const { confirm } = await import('@tauri-apps/plugin-dialog');
        const ok = await confirm(
          'You have unsaved changes. Close without saving?',
          { title: 'Unsaved Changes', kind: 'warning' }
        );
        if (!ok) return;
      }
      await appWindow.close();
    } catch (e) {
      console.error('Close failed:', e);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveError(false);
    try {
      const success = await saveProject(projectName);
      if (!success) {
        setSaveError(true);
      }
    } catch {
      setSaveError(true);
    } finally {
      setIsSaving(false);
    }
  };

  const getLedStatus = () => {
    if (isSaving) return 'blue';
    if (saveError) return 'error';
    if (isDirty) return 'warn';
    return 'ok';
  };

  const getLedLabel = () => {
    if (isSaving) return 'Saving...';
    if (saveError) return 'Error';
    if (isDirty) return 'Unsaved';
    return 'Saved';
  };

  return (
    <div data-flush className="h-10 bg-[var(--surface-raised)] border-b border-[var(--border-subtle)] flex items-center justify-between select-none z-[150] shrink-0">
      {/* Drag Region */}
      <div
        data-tauri-drag-region
        className="flex-grow flex items-center px-4 h-full gap-3"
      >
        <div className="flex items-center gap-2 pointer-events-none">
          <img
            src="/lumio.svg"
            alt="Lumio"
            style={{ width: 20, height: 20 }}
          />
          <span className="font-sora font-bold text-sm tracking-tight text-[var(--text-primary)]">Lumio</span>
        </div>

        <div className="relative pointer-events-auto" ref={fileMenuRef}>
          <Key
            active={isFileMenuOpen}
            onClick={() => setIsFileMenuOpen(!isFileMenuOpen)}
            className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium"
          >
            File
            <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isFileMenuOpen ? 'rotate-180' : ''}`} />
          </Key>

          {isFileMenuOpen && (
            <div className="absolute top-full left-0 mt-1 w-64 bg-[var(--surface-panel)] border border-[var(--border-default)] shadow-[var(--elevation-4)] rounded-[var(--borderRadius-lg)] overflow-hidden py-1 z-[110]">
              <button
                onClick={() => {
                  loadProject();
                  setIsFileMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-2 text-xs text-[var(--text-primary)] hover:bg-[var(--surface-inset)] transition-colors"
              >
                <FolderOpen className="w-4 h-4 text-[var(--accent-primary-default)]" />
                Open Project
              </button>
              <button
                onClick={() => {
                  setTemplateModalOpen(true);
                  setIsFileMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-2 text-xs text-[var(--text-primary)] hover:bg-[var(--surface-inset)] transition-colors"
              >
                <Layout className="w-4 h-4 text-[var(--accent-primary-default)]" />
                Templates
              </button>
              <button
                onClick={() => {
                  handleSave();
                  setIsFileMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-2 text-xs text-[var(--text-primary)] hover:bg-[var(--surface-inset)] transition-colors"
              >
                <Save className="w-4 h-4 text-[var(--accent-primary-default)]" />
                Save Project
              </button>
              <button
                onClick={() => { void saveAs(); setIsFileMenuOpen(false); }}
                className="w-full flex items-center gap-3 px-4 py-2 text-xs text-[var(--text-primary)] hover:bg-[var(--surface-inset)] transition-colors"
              >
                <Save className="w-4 h-4 text-[var(--accent-primary-default)]" />
                Save As
              </button>

              {recentProjects.length > 0 && (
                <>
                  <div className="h-px bg-[var(--border-default)] my-1" />
                  <div className="px-4 py-1.5 flex items-center gap-2 text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                    <Clock className="w-3 h-3" />
                    Recent Projects
                  </div>
                  {recentProjects.map((path) => (
                    <button
                      key={path}
                      onClick={() => {
                        loadProject(path);
                        setIsFileMenuOpen(false);
                      }}
                      className="w-full flex flex-col items-start px-4 py-2 text-xs text-[var(--text-primary)] hover:bg-[var(--surface-inset)] transition-colors group"
                    >
                      <span className="truncate w-full font-medium group-hover:text-[var(--accent-primary-default)]">
                        {path.split(/[\\/]/).pop()?.replace(/\.lumio(?:\.json)?$/i, '')}
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)] truncate w-full">
                        {path}
                      </span>
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
        </div>

        <div className="h-4 w-px bg-[var(--border-default)] mx-1" />

        <Key
          onClick={toggleCommandPalette}
          className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium"
          title="Command Palette (Ctrl+K)"
        >
          <Search className="w-3.5 h-3.5 text-[var(--accent-primary-default)]" />
          <span>Commands</span>
          <span className="text-[10px] font-mono text-[var(--text-muted)] ml-1 bg-[var(--surface-inset)] px-1 py-0.5 rounded border border-[var(--border-subtle)]">Ctrl+K</span>
        </Key>

        <Key
          active={isGridEnabled}
          onClick={toggleGrid}
          className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium"
          title="Toggle Grid (G)"
        >
          <Grid3X3 className="w-3.5 h-3.5" />
          Grid
        </Key>

        <div className="flex items-center gap-3 pointer-events-none ml-2">
          <div
            className="bg-[var(--surface-inset)] border border-[var(--border-subtle)] px-2.5 py-1 rounded-[var(--borderRadius-sm)] font-mono text-xs text-[var(--text-primary)] max-w-[180px] truncate shadow-[var(--instrument-key-pressed)]"
            title={projectName}
          >
            {projectName}
          </div>
          <Led status={getLedStatus() as any} label={getLedLabel()} />
        </div>
      </div>

      {/* Control Buttons - NO drag region here */}
      <div className="flex items-center h-full gap-1 px-2 pointer-events-auto">
        <div className="relative" ref={helpMenuRef}>
          <Key
            active={isHelpMenuOpen || isHelpModalOpen}
            onClick={() => setIsHelpMenuOpen(!isHelpMenuOpen)}
            className="p-2 rounded-[var(--borderRadius-sm)]"
            title="Help & Updates"
          >
            <HelpCircle className="w-4 h-4" />
          </Key>

          {isHelpMenuOpen && (
            <div className="absolute top-full right-0 mt-1 w-48 bg-[var(--surface-panel)] border border-[var(--border-default)] shadow-[var(--elevation-4)] rounded-[var(--borderRadius-lg)] overflow-hidden py-1 z-[110]">
              <button
                onClick={() => {
                  setHelpModalOpen(true);
                  setIsHelpMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-2 text-xs text-[var(--text-primary)] hover:bg-[var(--surface-inset)] transition-colors"
              >
                <HelpCircle className="w-4 h-4 text-[var(--accent-primary-default)]" />
                Help Center
              </button>
              <button
                onClick={() => {
                  updater.checkForUpdates();
                  setIsHelpMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-2 text-xs text-[var(--text-primary)] hover:bg-[var(--surface-inset)] transition-colors"
              >
                <RefreshCcw className="w-4 h-4 text-[var(--accent-primary-default)]" />
                Check for Updates
              </button>
            </div>
          )}
        </div>

        {/* Window Controls */}
        <div className="flex items-center h-full gap-1 px-1 border-l border-[var(--border-subtle)] ml-1">
          <Key
            onClick={handleMinimize}
            className="p-2 rounded-[var(--borderRadius-sm)]"
            title="Minimize"
          >
            <Minus className="w-4 h-4" />
          </Key>
          <Key
            onClick={handleMaximize}
            className="p-2 rounded-[var(--borderRadius-sm)]"
            title={isMaximized ? "Restore" : "Maximize"}
          >
            {isMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </Key>
          <Key
            onClick={handleClose}
            className="p-2 rounded-[var(--borderRadius-sm)] hover:bg-[var(--status-danger)] hover:text-white transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </Key>
        </div>
      </div>
    </div>
  );
};

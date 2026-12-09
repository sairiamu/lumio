import React, { useState } from 'react';
import { X, Download, FileJson, Image, FileCode, Upload, FileText, ClipboardCopy } from 'lucide-react';
import { useCanvasStore } from '../../store/canvasStore';
import { useExport } from '../../hooks/useExport';
import { useUiStore } from '../../store/uiStore';
import { ScrollArea } from '../../design/primitives/ScrollArea';
import { useProjectPack } from '../../hooks/useProjectPack';

export interface ExportModalProps {}

const ExportModalInner: React.FC = () => {
  const setExportModalOpen = useUiStore((s) => s.setExportModalOpen);
  const [activeTab, setActiveTab] = useState<'svg' | 'png' | 'pdf' | 'json'>('svg');
  const { exportAsSVG, handlePNGExport, handlePDFExport, handleCopyToClipboard, exportAsJSON, importProject } = useExport();
  const { projectPath } = useCanvasStore();
  const projectPack = useProjectPack();

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--surface-overlay)] p-4">
      <div className="w-[500px] max-h-[85vh] rounded-[var(--borderRadius-md)] overflow-hidden flex flex-col shadow-[var(--elevation-4)] animate-in fade-in zoom-in duration-200 border border-[var(--border-control)] bg-[var(--surface-panel)] text-[var(--text-primary)]">
        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-[var(--border-default)] bg-[var(--surface-raised)]">
          <h2 className="text-xl font-sora font-bold flex items-center gap-2 text-[var(--text-primary)]">
            <Download className="w-5 h-5 text-[var(--accent-primary-default)]" />
            Export Project
          </h2>
          <button
            onClick={() => setExportModalOpen(false)}
            className="p-1 hover:bg-[var(--surface-inset)] rounded-[var(--borderRadius-xs)] transition-colors cursor-pointer text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]"
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex p-2 gap-1 bg-[var(--surface-raised)] border-b border-[var(--border-default)]">
          <button
            onClick={() => setActiveTab('svg')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-[var(--borderRadius-sm)] transition-all cursor-pointer ${
            activeTab === 'svg' ? 'bg-[var(--accent-primary-default)] text-[var(--text-on-accent)] shadow-[var(--elevation-1)]' : 'hover:bg-[var(--surface-inset)] text-[var(--text-secondary)]'
            }`}
          >
            <FileCode className="w-4 h-4" />
            SVG
          </button>
          <button
            onClick={() => setActiveTab('png')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-[var(--borderRadius-sm)] transition-all cursor-pointer ${
            activeTab === 'png' ? 'bg-[var(--accent-primary-default)] text-[var(--text-on-accent)] shadow-[var(--elevation-1)]' : 'hover:bg-[var(--surface-inset)] text-[var(--text-secondary)]'
            }`}
          >
            <Image className="w-4 h-4" />
            PNG
          </button>
          <button
            onClick={() => setActiveTab('pdf')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-[var(--borderRadius-sm)] transition-all cursor-pointer ${
            activeTab === 'pdf' ? 'bg-[var(--accent-primary-default)] text-[var(--text-on-accent)] shadow-[var(--elevation-1)]' : 'hover:bg-[var(--surface-inset)] text-[var(--text-secondary)]'
            }`}
          >
            <FileText className="w-4 h-4" />
            PDF
          </button>
          <button
            onClick={() => setActiveTab('json')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-[var(--borderRadius-sm)] transition-all cursor-pointer ${
            activeTab === 'json' ? 'bg-[var(--accent-primary-default)] text-[var(--text-on-accent)] shadow-[var(--elevation-1)]' : 'hover:bg-[var(--surface-inset)] text-[var(--text-secondary)]'
            }`}
          >
            <FileJson className="w-4 h-4" />
            JSON
          </button>
        </div>

        {/* Content */}
        <ScrollArea className="p-8 flex flex-col gap-6">
          <div className="text-center">
            {activeTab === 'svg' && (
              <div className="space-y-4">
                <p className="text-text-muted text-sm">
                  High-quality vector export. Perfect for printing or editing in Figma/Illustrator.
                </p>
                <button
                  onClick={exportAsSVG}
                  className="w-full bg-[var(--accent-primary-default)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] font-bold py-3 rounded-[var(--borderRadius-sm)] shadow-[var(--elevation-1)] transition-all transform active:scale-[0.98] cursor-pointer"
                >
                  Export SVG
                </button>
              </div>
            )}
            {activeTab === 'png' && (
              <div className="space-y-4">
                <p className="text-text-muted text-sm">
                  Standard raster image at 2x resolution for sharpness.
                  Ideal for sharing or embedding in documents.
                </p>
                <button
                  onClick={handlePNGExport}
                  className="w-full bg-[var(--accent-primary-default)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] font-bold py-3 rounded-[var(--borderRadius-sm)] shadow-[var(--elevation-1)] transition-all transform active:scale-[0.98] cursor-pointer"
                >
                  Export PNG
                </button>
              </div>
            )}
            {activeTab === 'pdf' && (
              <div className="space-y-4">
                <p className="text-text-muted text-sm">
                  Document format. Great for sharing a fixed layout or printing.
                </p>
                <button
                  onClick={handlePDFExport}
                  className="w-full bg-[var(--accent-primary-default)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] font-bold py-3 rounded-[var(--borderRadius-sm)] shadow-[var(--elevation-1)] transition-all transform active:scale-[0.98] cursor-pointer"
                >
                  Export PDF
                </button>
              </div>
            )}
            {activeTab === 'json' && (
              <div className="space-y-4">
                <p className="text-text-muted text-sm">
                  Save your full project including nodes, edges, and freehand strokes.
                  Use this to backup or move your work.
                </p>
                <div className="flex gap-4">
                  <button
                    onClick={exportAsJSON}
                    className="flex-1 bg-[var(--accent-primary-default)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] font-bold py-3 rounded-[var(--borderRadius-sm)] shadow-[var(--elevation-1)] transition-all transform active:scale-[0.98] cursor-pointer"
                  >
                    Save File
                  </button>
                  <button
                    onClick={importProject}
                    className="flex-1 bg-[var(--surface-raised)] hover:bg-[var(--surface-inset)] border border-[var(--border-control)] text-[var(--text-primary)] font-bold py-3 rounded-[var(--borderRadius-sm)] transition-all flex items-center justify-center gap-2 transform active:scale-[0.98] cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    Load File
                  </button>
                </div>
              </div>
            )}
            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--border-default)] pt-5">
              <button type="button" disabled={projectPack.busy || !projectPath} onClick={() => void projectPack.exportPack(projectPath)} className="rounded-[var(--borderRadius-sm)] border border-[var(--border-control)] bg-[var(--surface-raised)] px-3 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-inset)] disabled:opacity-50">Export Pack</button>
              <button type="button" disabled={projectPack.busy} onClick={() => void projectPack.importPack()} className="rounded-[var(--borderRadius-sm)] border border-[var(--border-control)] bg-[var(--surface-raised)] px-3 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-inset)] disabled:opacity-50">Import Pack</button>
            </div>
            {projectPack.busy && <p role="status" className="mt-3 text-sm text-[var(--text-secondary)]">Preparing project pack…</p>}
          </div>

          <div className="pt-2 border-t border-[var(--border-default)]">
            <button
              onClick={handleCopyToClipboard}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-[var(--borderRadius-sm)] border border-[var(--border-control)] bg-[var(--surface-raised)] hover:bg-[var(--surface-inset)] text-[var(--text-primary)] font-medium transition-all active:scale-[0.98] cursor-pointer"
            >
              <ClipboardCopy className="w-4 h-4" />
              Copy to Clipboard
              <span className="text-[10px] opacity-40 ml-1">Ctrl+Shift+C</span>
            </button>
          </div>
        </ScrollArea>

        <div className="bg-[var(--surface-raised)] px-6 py-4 text-[10px] text-[var(--text-muted)] text-center uppercase tracking-widest border-t border-[var(--border-default)]">
          Lumio Export Engine v1.5
        </div>
      </div>
    </div>
  );
};

export const ExportModal: React.FC<ExportModalProps> = () => {
  const isExportModalOpen = useUiStore((s) => s.isExportModalOpen);

  if (!isExportModalOpen) return null;

  return <ExportModalInner />;
};

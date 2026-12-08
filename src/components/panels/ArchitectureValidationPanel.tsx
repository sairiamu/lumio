import React from 'react';
import * as Lucide from 'lucide-react';
import { useCanvasStore } from '../../store/canvasStore';
import { validateProject } from '../../utils/semanticValidation';
import { useUiStore } from '../../store/uiStore';

export const ArchitectureValidationPanel: React.FC = () => {
  const {
    nodes,
    edges,
    setSelectedNodeIds,
    setSelectedEdgeIds
  } = useCanvasStore();
  const isArchitectureValidationModalOpen = useUiStore((s) => s.isArchitectureValidationModalOpen);
  const activeValidationResult = useUiStore((s) => s.activeValidationResult);
  const setArchitectureValidationModalOpen = useUiStore((s) => s.setArchitectureValidationModalOpen);
  const setActiveValidationResult = useUiStore((s) => s.setActiveValidationResult);

  if (!isArchitectureValidationModalOpen) return null;

  const handleRunValidation = () => {
    const result = validateProject(nodes, edges);
    setActiveValidationResult(result);
  };

  const currentResult = activeValidationResult || validateProject(nodes, edges);

  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case 'critical':
        return { icon: <Lucide.AlertOctagon size={14} style={{ color: 'var(--status-danger)' }} /> };
      case 'error':
        return { icon: <Lucide.AlertCircle size={14} style={{ color: 'var(--status-warning)' }} /> };
      case 'warning':
        return { icon: <Lucide.AlertTriangle size={14} style={{ color: 'var(--status-warning)' }} /> };
      default:
        return { icon: <Lucide.Info size={14} style={{ color: 'var(--status-info)' }} /> };
    }
  };

  const handleIssueClick = (issue: any) => {
    if (issue.affectedNodeIds && issue.affectedNodeIds.length > 0) {
      setSelectedNodeIds(issue.affectedNodeIds);
    } else {
      setSelectedNodeIds([]);
    }

    if (issue.affectedEdgeIds && issue.affectedEdgeIds.length > 0) {
      setSelectedEdgeIds(issue.affectedEdgeIds);
    } else {
      setSelectedEdgeIds([]);
    }
  };

  return (
    <div className="fixed right-4 top-24 w-[340px] max-h-[calc(100vh-140px)] z-50 flex flex-col overflow-hidden animate-in fade-in slide-in-from-right-4 duration-200 bg-[var(--surface-panel)] border border-[var(--border-default)] rounded-[var(--borderRadius-xl)] shadow-[var(--elevation-3)] text-[var(--text-primary)]">
      {/* Header */}
      <div className="p-4 border-b border-[var(--border-default)] flex items-center justify-between bg-[var(--surface-raised)]">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-[var(--accent-primary-subtle)] text-[var(--accent-primary-default)]">
            <Lucide.ShieldCheck size={16} />
          </div>
          <h2 className="text-[var(--text-primary)] font-black text-[11px] tracking-[0.2em] uppercase">Architecture Guard</h2>
        </div>
        <button
          onClick={() => setArchitectureValidationModalOpen(false)}
          className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] rounded"
          aria-label="Close panel"
        >
          <Lucide.X size={16} />
        </button>
      </div>

      {/* Metrics Summary */}
      <div className="p-4 bg-[var(--surface-inset)] border-b border-[var(--border-default)] grid grid-cols-4 gap-2 text-center">
        <div className="p-2 rounded-xl bg-[var(--surface-raised)] border border-[var(--border-default)]">
          <p className="text-[14px] font-black text-[var(--text-primary)]">{currentResult.summary.criticals}</p>
          <p className="text-[8px] uppercase tracking-wider text-[var(--text-muted)] font-bold">Crit</p>
        </div>
        <div className="p-2 rounded-xl bg-[var(--surface-raised)] border border-[var(--border-default)]">
          <p className="text-[14px] font-black text-[var(--text-primary)]">{currentResult.summary.errors}</p>
          <p className="text-[8px] uppercase tracking-wider text-[var(--text-muted)] font-bold">Err</p>
        </div>
        <div className="p-2 rounded-xl bg-[var(--surface-raised)] border border-[var(--border-default)]">
          <p className="text-[14px] font-black text-[var(--text-primary)]">{currentResult.summary.warnings}</p>
          <p className="text-[8px] uppercase tracking-wider text-[var(--text-muted)] font-bold">Warn</p>
        </div>
        <div className="p-2 rounded-xl bg-[var(--surface-raised)] border border-[var(--border-default)]">
          <p className="text-[14px] font-black text-[var(--text-primary)]">{currentResult.summary.infos}</p>
          <p className="text-[8px] uppercase tracking-wider text-[var(--text-muted)] font-bold">Info</p>
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="p-3 bg-[var(--surface-raised)] border-b border-[var(--border-default)]">
        <button
          onClick={handleRunValidation}
          className="w-full py-2 px-4 rounded-xl bg-[var(--accent-primary-default)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-on-accent)] text-[11px] font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[var(--elevation-1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]"
        >
          <Lucide.RefreshCw size={12} className="animate-spin-slow" />
          Re-Scan Architecture
        </button>
      </div>

      {/* Issues Queue */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 flex flex-col gap-3 bg-[var(--surface-canvas)] max-h-[400px]">
        {currentResult.issues.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-[var(--text-secondary)]">
            <Lucide.CheckCircle size={32} style={{ color: 'var(--status-success)' }} className="mb-3" />
            <p className="text-[11px] font-black uppercase tracking-widest text-[var(--text-primary)]">Compliant Stack</p>
            <p className="text-[10px] text-center mt-1 px-4 leading-relaxed text-[var(--text-secondary)]">No architecture rule or policy violations detected.</p>
          </div>
        ) : (
          currentResult.issues.map((issue: any, index: number) => {
            const styles = getSeverityStyles(issue.severity);
            return (
              <div
                key={index}
                onClick={() => handleIssueClick(issue)}
                className="p-3 rounded-xl border border-[var(--border-control)] bg-[var(--surface-raised)] text-left text-[var(--text-primary)] cursor-pointer transition-all hover:bg-[var(--surface-inset)] active:scale-[0.99] flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold text-[11px]">
                    {styles.icon}
                    <span>{issue.title}</span>
                  </div>
                  <span className="text-[8px] text-[var(--text-muted)] font-mono tracking-tight">{issue.ruleId}</span>
                </div>
                <p className="text-[10px] text-[var(--text-secondary)] leading-normal">{issue.message}</p>
                {issue.remediation && (
                  <div className="mt-1 pt-1.5 border-t border-[var(--border-default)] flex flex-col gap-0.5">
                    <span className="text-[8px] font-bold text-[var(--text-secondary)] uppercase tracking-wide flex items-center gap-1">
                      <Lucide.Wrench size={10} /> Recommendation
                    </span>
                    <p className="text-[9px] text-[var(--text-secondary)] leading-relaxed italic">{issue.remediation}</p>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

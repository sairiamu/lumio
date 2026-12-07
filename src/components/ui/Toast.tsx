import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { useCanvasStore, ToastMessage } from '../../store/canvasStore';

const Toast: React.FC<ToastMessage & { onClose: () => void }> = ({ message, type, onClose }) => {
  const bgColor = {
    success: 'var(--status-success)', // Mint
    error: 'var(--status-danger)',   // Ember
    info: 'var(--accent-primary-default)',    // Iris
  }[type];

  return (
    <div
      className="px-5 py-2.5 rounded-full shadow-[var(--elevation-3)] border border-[var(--border-control)] text-[var(--text-on-accent)] font-medium text-sm flex items-center gap-2 animate-in slide-in-from-bottom-4 fade-in duration-300"
      style={{ backgroundColor: bgColor }}
    >
      {message}
      <button type="button" onClick={onClose} aria-label="Dismiss notification" className="pointer-events-auto ml-2 rounded p-1 hover:bg-[var(--surface-overlay)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-on-accent)]">
        <X size={14} />
      </button>
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const toasts = useCanvasStore((state) => state.toasts);
  const removeToast = useCanvasStore((state) => state.removeToast);

  useEffect(() => {
    const closeLatestToast = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && toasts.length > 0) removeToast(toasts[toasts.length - 1].id);
    };
    window.addEventListener('keydown', closeLatestToast);
    return () => window.removeEventListener('keydown', closeLatestToast);
  }, [toasts, removeToast]);

  return (
    <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2 pointer-events-none items-center">
      {toasts.map((toast) => (
        <Toast key={toast.id} {...toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  );
};

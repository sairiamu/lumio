import React from 'react';
import { EdgePathType } from '../../types';

export const EDGE_PATH_OPTIONS: { value: EdgePathType; label: string; path: string }[] = [
  { value: 'bezier', label: 'Curved', path: 'M2 18 C10 18 14 6 22 6' },
  { value: 'smoothstep', label: 'Rounded step', path: 'M2 18 H9 Q12 18 12 15 V9 Q12 6 15 6 H22' },
  { value: 'step', label: 'Sharp step', path: 'M2 18 H12 V6 H22' },
  { value: 'straight', label: 'Straight', path: 'M2 18 L22 6' },
];

export const EdgePathPreview: React.FC<{ path: string }> = ({ path }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-6 shrink-0" fill="none">
    <path d={path} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

interface EdgePathTypePickerProps {
  value: EdgePathType;
  onChange: (value: EdgePathType) => void;
  compact?: boolean;
}

export const EdgePathTypePicker: React.FC<EdgePathTypePickerProps> = ({ value, onChange, compact = false }) => (
  <div className={`grid ${compact ? 'grid-cols-2' : 'grid-cols-2'} gap-2`}>
    {EDGE_PATH_OPTIONS.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={value === option.value}
        onClick={() => onChange(option.value)}
        className={`flex items-center gap-2 rounded-[var(--borderRadius-sm)] border px-2 py-1.5 text-xs transition-colors ${value === option.value ? 'border-[var(--accent-primary-default)] bg-[var(--accent-primary-subtle)] text-[var(--text-primary)]' : 'border-[var(--border-default)] bg-[var(--surface-raised)] text-[var(--text-secondary)] hover:bg-[var(--surface-panel)]'}`}
      >
        <EdgePathPreview path={option.path} />
        <span>{option.label}</span>
      </button>
    ))}
  </div>
);

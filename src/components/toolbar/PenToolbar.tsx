import React from 'react';
import { useCanvasStore } from '../../store/canvasStore';
import { useUiStore } from '../../store/uiStore';
import { Bezel, Key } from '../../design/primitives';

export const PenToolbar: React.FC = () => {
  const { penColor, setPenColor, penWidth, setPenWidth } = useCanvasStore();
  const currentTool = useUiStore((s) => s.currentTool);

  if (currentTool !== 'draw' && currentTool !== 'eraser') return null;

  const colors = [
    '#E2E8F0', '#3B82F6', '#10B981', '#EF4444',
    '#F59E0B', '#3B82F6', '#60A5FA', '#0F172A'
  ];

  const widths = [
    { label: 'Thin', value: 2 },
    { label: 'Medium', value: 4 },
    { label: 'Thick', value: 8 },
  ];

  return (
    <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50">
      <Bezel className="gap-6 shadow-2xl">
        <div className="flex items-center gap-2 pr-4 border-r border-[var(--border-default)]">
          {colors.map((color) => (
            <button
              key={color}
              onClick={() => setPenColor(color)}
              className={`w-6 h-6 rounded-full border border-white/20 transition-all hover:scale-125 ${
                penColor === color ? 'ring-2 ring-[var(--accent-secondary-default)] ring-offset-2 ring-offset-[var(--surface-panel)]' : ''
              }`}
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
          <div className="relative w-6 h-6 rounded-full border border-white/20 overflow-hidden hover:scale-125 transition-all">
            <input
              type="color"
              value={penColor}
              onChange={(e) => setPenColor(e.target.value)}
              className="absolute -top-1 -left-1 w-[150%] h-[150%] cursor-pointer"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          {widths.map((width) => (
            <Key
              key={width.value}
              active={penWidth === width.value}
              onClick={() => setPenWidth(width.value)}
              className="flex items-center gap-2 px-3 py-1.5"
            >
              <div
                className="rounded-full bg-current"
                style={{ width: width.value + 4, height: width.value + 4 }}
              />
              <span className="text-[10px] font-bold uppercase tracking-widest">{width.label}</span>
            </Key>
          ))}
        </div>
      </Bezel>
    </div>
  );
};

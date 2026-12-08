import React from 'react';
import { useCanvasStore } from '../../store/canvasStore';
import { getCatalogItem } from '../../data/architectureCatalog';
import { Cpu } from 'lucide-react';
import { Plate } from '../../design/primitives';

export const DynamicCatalogProperties: React.FC = () => {
  const { nodes, selectedNodeIds, updateNodeData } = useCanvasStore();
  const selectedNode = nodes.find((n) => selectedNodeIds.includes(n.id));

  if (!selectedNode || !selectedNode.data.catalogId) return null;

  const catalogItem = getCatalogItem(selectedNode.data.catalogId);
  if (!catalogItem || !catalogItem.properties || catalogItem.properties.length === 0) return null;

  const currentParameters = (selectedNode.data.parameters as { key: string; value: string }[]) || [];

  const handlePropertyChange = (key: string, value: string) => {
    const updatedParameters = [...currentParameters];
    const paramIndex = updatedParameters.findIndex((p) => p.key === key);

    if (paramIndex !== -1) {
      updatedParameters[paramIndex] = { key, value };
    } else {
      updatedParameters.push({ key, value });
    }

    updateNodeData(selectedNode.id, {
      parameters: updatedParameters,
    });
  };

  return (
    <div className="flex flex-col gap-3 mt-4">
      <div className="flex items-center gap-2 mb-1">
        <Plate className="flex items-center gap-2 w-full">
          <Cpu size={14} className="text-[var(--accent-primary-default)]" />
          <span>Technical Parameters</span>
        </Plate>
      </div>

      <div className="flex flex-col gap-4 p-3.5 rounded-[var(--borderRadius-lg)] bg-[var(--surface-inset)] border border-[var(--border-default)]">
        <div className="flex flex-col gap-3">
          {catalogItem.properties.map((prop) => {
            const currentParam = currentParameters.find((p) => p.key === prop.key);
            const currentValue = currentParam ? currentParam.value : String(prop.defaultValue ?? '');

            return (
              <div key={prop.key} className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold uppercase tracking-widest text-[var(--text-muted)] font-mono">
                  {prop.label}
                </label>

                {prop.type === 'select' ? (
                  <select
                    value={currentValue}
                    onChange={(e) => handlePropertyChange(prop.key, e.target.value)}
                    className="w-full bg-[var(--surface-panel)] border border-[var(--border-control)] rounded-[var(--borderRadius-sm)] px-2.5 py-1.5 text-[11px] text-[var(--text-primary)] outline-none focus:border-[var(--border-focus)] transition-colors"
                  >
                    {prop.options?.map((opt) => (
                      <option key={opt} value={opt} className="bg-[var(--surface-panel)] text-[var(--text-primary)]">
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : prop.type === 'boolean' ? (
                  <div className="flex items-center gap-2 py-1">
                    <input
                      type="checkbox"
                      id={`prop-${prop.key}`}
                      checked={currentValue === 'true'}
                      onChange={(e) => handlePropertyChange(prop.key, String(e.target.checked))}
                      className="w-3.5 h-3.5 rounded-[var(--borderRadius-xs)] bg-[var(--surface-panel)] border border-[var(--border-control)] text-[var(--accent-primary-default)] focus:ring-0 focus:ring-offset-0 cursor-pointer"
                    />
                    <label htmlFor={`prop-${prop.key}`} className="text-[11px] text-[var(--text-secondary)] select-none cursor-pointer">
                      {prop.description || 'Enable capability'}
                    </label>
                  </div>
                ) : (
                  <input
                    type={prop.type === 'number' ? 'number' : 'text'}
                    value={currentValue}
                    onChange={(e) => handlePropertyChange(prop.key, e.target.value)}
                    placeholder={prop.description || prop.label}
                    className="w-full bg-[var(--surface-panel)] border border-[var(--border-control)] rounded-[var(--borderRadius-sm)] px-2.5 py-1.5 text-[11px] text-[var(--text-primary)] outline-none focus:border-[var(--border-focus)] transition-colors placeholder:text-[var(--text-muted)]"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

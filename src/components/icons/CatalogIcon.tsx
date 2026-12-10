import React from 'react';
import * as Lucide from 'lucide-react';
import iconManifest from '../../assets/cloud-icons/icons.json';

interface CatalogIconProps {
  icon: string;
  size?: number;
  className?: string;
}

interface ManifestIcon {
  id: string;
  file: string;
}

const iconFiles = import.meta.glob('../../assets/cloud-icons/**/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;
const manifest = iconManifest as ManifestIcon[];
const filesById = new Map(manifest.map((entry) => [entry.id, entry.file]));
const getLucideIcon = (name: string): React.ElementType => {
  const candidate = (Lucide as unknown as Record<string, React.ElementType>)[name];
  return candidate || Lucide.Box;
};

export const CatalogIcon: React.FC<CatalogIconProps> = ({ icon, size = 20, className }) => {
  const file = filesById.get(icon);
  const source = file ? iconFiles[`../../assets/cloud-icons/${file}`] : undefined;
  if (source) return <img src={source} width={size} height={size} className={className} alt="" aria-hidden="true" />;
  const Icon = getLucideIcon(icon);
  return <Icon size={size} className={className} aria-hidden="true" />;
};

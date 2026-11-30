export type ThemeName = 'light' | 'dark';

export interface Theme {
  id: ThemeName;
  name: string;
  category: 'professional';
  colors: {
    bg: string;
    bgElevated: string;
    canvasBg: string;
    accent: string;
    text: string;
    clay1?: string;
    clay2?: string;
  };
  background?: string;
  canvas?: string;
  panel?: string;
  border?: string;
  textMuted?: string;
  accentLight?: string;
  success?: string;
  danger?: string;
  gridColor?: string;
}

export const themes: Theme[] = [
  {
    id: 'dark',
    name: 'Dark (Engineering Workbench)',
    category: 'professional',
    colors: {
      bg: '#0D0F12',
      bgElevated: '#1E222B',
      canvasBg: '#0D0F12',
      accent: '#6366F1',
      text: '#F8F9FA',
    }
  },
  {
    id: 'light',
    name: 'Light (Engineering Workbench)',
    category: 'professional',
    colors: {
      bg: '#F8F9FA',
      bgElevated: '#FFFFFF',
      canvasBg: '#F8F9FA',
      accent: '#4F46E5',
      text: '#111827',
    }
  }
];

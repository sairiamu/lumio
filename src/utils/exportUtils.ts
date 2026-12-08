import { useCanvasStore } from '../store/canvasStore';
import { Node, Edge } from '@xyflow/react';
import { NodeData, EdgeData, EdgePathType, Stroke, ShapeStyle, ProjectMetadata } from '../types';

function getCanvasExportBackground(): string {
  return getComputedStyle(document.documentElement).getPropertyValue('--surface-canvas').trim() || 'transparent';
}

export async function exportPNG(): Promise<Uint8Array> {
  const { toPng } = await import('html-to-image');
  const node = document.querySelector('.react-flow__viewport') as HTMLElement;
  if (!node) throw new Error('Viewport element not found');

  const svgEls = node.querySelectorAll('svg');
  svgEls.forEach((svg) => {
    if (!svg.getAttribute('width')) {
      const box = svg.getBoundingClientRect();
      svg.setAttribute('width', String(box.width));
      svg.setAttribute('height', String(box.height));
    }
  });

  const dataUrl = await toPng(node, {
    pixelRatio: 2,
    backgroundColor: getCanvasExportBackground(),
    includeQueryParams: true,
    skipFonts: false,
  });

  const base64 = dataUrl.split(',')[1];
  if (!base64) throw new Error('Invalid image data');

  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}

export async function exportSVG(): Promise<Uint8Array> {
  const { toSvg } = await import('html-to-image');
  const node = document.querySelector('.react-flow') as HTMLElement;
  if (!node) throw new Error('Canvas not found');

  const dataUrl = await toSvg(node, {
    backgroundColor: getCanvasExportBackground(),
    filter: (child) => {
      if (child instanceof Element) {
        if (child.classList.contains('react-flow__controls')) return false;
        if (child.classList.contains('react-flow__minimap')) return false;
      }
      return true;
    }
  });

  let svgString: string;

  if (dataUrl.includes('base64,')) {
    const base64 = dataUrl.split('base64,')[1];
    svgString = atob(base64);
  } else {
    const encoded = dataUrl.split('data:image/svg+xml;charset=utf-8,')[1];
    svgString = decodeURIComponent(encoded);
  }

  const trimmed = svgString.trimStart();
  if (!trimmed.startsWith('<')) {
    throw new Error('SVG extraction failed — content does not start with <');
  }

  const encoder = new TextEncoder();
  return encoder.encode(trimmed);
}

export const LUMIO_PROJECT_VERSION = '1.2';

export interface LumioProject {
  schemaVersion?: '2.1';
  version: string;
  projectName: string;
  exportedAt: string;
  nodes: Node<NodeData>[];
  edges: Edge<EdgeData>[];
  freehandStrokes: Stroke[];
  shapeStyle: ShapeStyle;
  gridStyle?: 'lines' | 'plain';
  defaultPathType?: EdgePathType;
  metadata?: ProjectMetadata;
}

export function migrateProject(json: unknown): LumioProject {
  if (!json || typeof json !== 'object' || json === null) {
    return json as LumioProject;
  }

  let migrated = JSON.parse(JSON.stringify(json));
  migrated.gridStyle = migrated.gridStyle === 'plain' || migrated.gridStyle === 'none' ? 'plain' : 'lines';
  if (!['bezier', 'smoothstep', 'step', 'straight'].includes(migrated.defaultPathType)) migrated.defaultPathType = 'bezier';
  let version = migrated.version || '1.0';

  if (version === '1.0') {
    if (Array.isArray(migrated.nodes)) {
      migrated.nodes = migrated.nodes.map((node: any) => {
        if (node.data && !node.data.semantic) {
          node.data = {
            ...node.data,
            semantic: { category: 'generic', metadata: {} }
          };
        }
        return node;
      });
    }
    if (Array.isArray(migrated.edges)) {
      migrated.edges = migrated.edges.map((edge: any) => {
        if (edge.data && !edge.data.semantic) {
          edge.data = {
            ...edge.data,
            semantic: { relationship: 'generic', metadata: {} }
          };
        }
        return edge;
      });
    }
    version = '1.1';
  }

  if (version === '1.1') {
    if (!migrated.metadata) {
      migrated.metadata = {
        description: '',
        tags: [],
        createdWith: 'Lumio'
      };
    }
    version = '1.2';
  }

  migrated.version = LUMIO_PROJECT_VERSION;
  migrated.schemaVersion = '2.1';
  delete migrated.projectType;

  if (Array.isArray(migrated.nodes)) {
    migrated.nodes.forEach((node: any) => {
      if (node.data && !node.data.semantic) {
        node.data.semantic = { category: 'generic', metadata: {} };
      }
    });
  }
  if (Array.isArray(migrated.edges)) {
    migrated.edges.forEach((edge: any) => {
      if (edge.data && !edge.data.semantic) {
        edge.data.semantic = { relationship: 'generic', metadata: {} };
      }
    });
  }

  return migrated as LumioProject;
}

export function buildProjectJSON(): string {
  const state = useCanvasStore.getState();
  const project: LumioProject = {
    schemaVersion: '2.1',
    version: LUMIO_PROJECT_VERSION,
    projectName: state.projectName,
    exportedAt: new Date().toISOString(),
    nodes: state.nodes,
    edges: state.edges,
    freehandStrokes: state.freehandStrokes,
    shapeStyle: state.shapeStyle,
    gridStyle: state.gridStyle,
    defaultPathType: state.defaultPathType,
    metadata: {
      ...state.projectMetadata,
      semanticVersion: LUMIO_PROJECT_VERSION,
    }
  };

  return JSON.stringify(project, null, 2);
}

export async function exportPDF(): Promise<Uint8Array> {
  const { toPng } = await import('html-to-image');
  const { jsPDF } = await import('jspdf');

  const node = document.querySelector('.react-flow__viewport') as HTMLElement;
  if (!node) throw new Error('Canvas not found');

  const svgEls = node.querySelectorAll('svg');
  svgEls.forEach((svg) => {
    if (!svg.getAttribute('width')) {
      const box = svg.getBoundingClientRect();
      svg.setAttribute('width', String(box.width));
      svg.setAttribute('height', String(box.height));
    }
  });

  const dataUrl = await toPng(node, {
    pixelRatio: 2,
    backgroundColor: getCanvasExportBackground(),
    includeQueryParams: true,
    skipFonts: false,
  });

  const bounds = node.getBoundingClientRect();
  const w = bounds.width;
  const h = bounds.height;
  const orientation = w > h ? 'landscape' : 'portrait';

  const pdf = new jsPDF({
    orientation,
    unit: 'px',
    format: [w, h],
    hotfixes: ['px_scaling'],
  });

  pdf.addImage(dataUrl, 'PNG', 0, 0, w, h);
  const dataUri = pdf.output('datauristring');
  const base64 = dataUri.split(',')[1];
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}

export async function copyCanvasToClipboard(): Promise<void> {
  const { toPng } = await import('html-to-image');
  const node = document.querySelector('.react-flow__viewport') as HTMLElement;
  if (!node) throw new Error('Canvas not found');

  const svgEls = node.querySelectorAll('svg');
  svgEls.forEach((svg) => {
    if (!svg.getAttribute('width')) {
      const box = svg.getBoundingClientRect();
      svg.setAttribute('width', String(box.width));
      svg.setAttribute('height', String(box.height));
    }
  });

  const dataUrl = await toPng(node, {
    pixelRatio: 2,
    backgroundColor: getCanvasExportBackground(),
    includeQueryParams: true,
    skipFonts: false,
  });

  const res = await fetch(dataUrl);
  const blob = await res.blob();

  await navigator.clipboard.write([
    new ClipboardItem({ 'image/png': blob })
  ]);
}

export function showToast(message: string, type: 'success' | 'error' | 'info'): void {
  useCanvasStore.getState().addToast(message, type);
}

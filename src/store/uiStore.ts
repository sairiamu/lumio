import { create } from 'zustand';
import { ToolType } from '../types';
import { NodeSemantic } from '../types/semantic';

interface UiState {
  currentTool: ToolType;
  setCurrentTool: (tool: ToolType) => void;
  pendingNodeType: string | null;
  setPendingNodeType: (type: string | null) => void;
  pendingNodeTitle: string | null;
  setPendingNodeTitle: (title: string | null) => void;
  pendingNodeSemantic: NodeSemantic | null;
  setPendingNodeSemantic: (semantic: NodeSemantic | null) => void;
  pendingCatalogItemId: string | null;
  setPendingCatalogItemId: (id: string | null) => void;
  isExportModalOpen: boolean; setExportModalOpen: (open: boolean) => void;
  isThemePickerOpen: boolean; setThemePickerOpen: (open: boolean) => void;
  isShapeLibraryOpen: boolean; setIsShapeLibraryOpen: (open: boolean) => void;
  isArchitectureCatalogOpen: boolean; setIsArchitectureCatalogOpen: (open: boolean) => void;
  isTemplateModalOpen: boolean; setTemplateModalOpen: (open: boolean) => void;
  isCommandPaletteOpen: boolean; toggleCommandPalette: () => void;
  isHelpModalOpen: boolean; setHelpModalOpen: (open: boolean) => void;
  isArchitectureValidationModalOpen: boolean;
  setArchitectureValidationModalOpen: (open: boolean) => void;
  activeValidationResult: any | null;
  setActiveValidationResult: (result: any | null) => void;
  isMinimapOpen: boolean; toggleMinimap: () => void;
  isSearchOpen: boolean; setIsSearchOpen: (open: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
  currentTool: 'select', setCurrentTool: (currentTool) => set({ currentTool }),
  pendingNodeType: null, setPendingNodeType: (pendingNodeType) => set({ pendingNodeType }),
  pendingNodeTitle: null, setPendingNodeTitle: (pendingNodeTitle) => set({ pendingNodeTitle }),
  pendingNodeSemantic: null, setPendingNodeSemantic: (pendingNodeSemantic) => set({ pendingNodeSemantic }),
  pendingCatalogItemId: null, setPendingCatalogItemId: (pendingCatalogItemId) => set({ pendingCatalogItemId }),
  isExportModalOpen: false, setExportModalOpen: (isExportModalOpen) => set({ isExportModalOpen }),
  isThemePickerOpen: false, setThemePickerOpen: (isThemePickerOpen) => set({ isThemePickerOpen }),
  isShapeLibraryOpen: false, setIsShapeLibraryOpen: (isShapeLibraryOpen) => set({ isShapeLibraryOpen }),
  isArchitectureCatalogOpen: false, setIsArchitectureCatalogOpen: (isArchitectureCatalogOpen) => set({ isArchitectureCatalogOpen }),
  isTemplateModalOpen: false, setTemplateModalOpen: (isTemplateModalOpen) => set({ isTemplateModalOpen }),
  isCommandPaletteOpen: false, toggleCommandPalette: () => set((state) => ({ isCommandPaletteOpen: !state.isCommandPaletteOpen })),
  isHelpModalOpen: false, setHelpModalOpen: (isHelpModalOpen) => set({ isHelpModalOpen }),
  isArchitectureValidationModalOpen: false, setArchitectureValidationModalOpen: (isArchitectureValidationModalOpen) => set({ isArchitectureValidationModalOpen }),
  activeValidationResult: null, setActiveValidationResult: (activeValidationResult) => set({ activeValidationResult }),
  isMinimapOpen: false, toggleMinimap: () => set((state) => ({ isMinimapOpen: !state.isMinimapOpen })),
  isSearchOpen: false, setIsSearchOpen: (isSearchOpen) => set({ isSearchOpen }),
}));

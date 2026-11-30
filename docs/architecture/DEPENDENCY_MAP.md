# Lumio — Dependency Map & Architectural Coupling

This document maps out inter-module dependencies, store boundaries, and coupling points across the Lumio repository.

---

## 1. High-Level Dependency Graph

```mermaid
graph TD
    subgraph Core Shell
        App[App.tsx] --> Dashboard[Dashboard.tsx]
        App --> Elemental[ElementalSketch.tsx]
        App --> Electrical[ElectricalProject.tsx]
    end

    subgraph Stores
        Elemental --> CS[canvasStore.ts]
        Electrical --> CIS[circuitStore.ts]
        Dashboard --> CS
    end

    subgraph Canvas Layers
        Elemental --> DC[DiagramCanvas.tsx]
        Electrical --> CC[CircuitCanvas.tsx]
        DC --> Nodes[Nodes & Edges]
        CC --> CircuitNodes[Circuit Nodes & WireEdge]
    end

    subgraph Engine & Validation
        DC --> Validation[validationEngine.ts]
        Validation --> Rules[coreRules.ts & deterministicRules.ts]
    end

    subgraph Desktop & Export
        CS --> FileIO[useFileIO.ts]
        CS --> Export[useExport.ts]
        FileIO --> TauriFS[@tauri-apps/plugin-fs]
    end
```

---

## 2. Module Coupling Details

- **Entry to Shell**: [App.tsx](file:///C:/dev/lumio/src/App.tsx) imports [Dashboard.tsx](file:///C:/dev/lumio/src/pages/Dashboard.tsx), [ElementalSketch.tsx](file:///C:/dev/lumio/src/pages/ElementalSketch.tsx), and [ElectricalProject.tsx](file:///C:/dev/lumio/src/pages/ElectricalProject.tsx).
- **State Segregation**: 
  - Diagram mode relies exclusively on [canvasStore.ts](file:///C:/dev/lumio/src/store/canvasStore.ts).
  - Electrical mode relies exclusively on [circuitStore.ts](file:///C:/dev/lumio/src/store/circuitStore.ts).
  - *Observation*: This dual-store pattern prevents cross-domain contamination but duplicates store configuration boilerplates (Zustand persist middleware).
- **Validation decoupling**: [validationEngine.ts](file:///C:/dev/lumio/src/utils/validationEngine.ts) is fully headless and independent of React/Zustand, receiving nodes and edges as pure function parameters from [ArchitectureValidationPanel.tsx](file:///C:/dev/lumio/src/components/panels/ArchitectureValidationPanel.tsx).
- **Tauri Integration**: File I/O ([useFileIO.ts](file:///C:/dev/lumio/src/hooks/useFileIO.ts)) and export hooks ([useExport.ts](file:///C:/dev/lumio/src/hooks/useExport.ts)) depend directly on Tauri OS plugins (`@tauri-apps/plugin-fs`, `@tauri-apps/plugin-dialog`), falling back gracefully or operating within the Tauri desktop container.

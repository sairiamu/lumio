# Lumio — Migration Plan & Prioritized Recommendations

This document outlines the strategic migration plan to transition Lumio into a professional **System Design and Simulation Studio** for software, cloud, distributed systems, and infrastructure engineers.

---

## 1. Product Direction Alignment

Lumio's evolution requires expanding beyond generic shapes and basic scaffolding into robust architecture modeling, infrastructure design, system simulation, and validation.

---

## 2. Phased Migration Roadmap

### Phase 1: Unified Document Model & Store Refactoring
- **Objective**: Modularize [canvasStore.ts](file:///C:/dev/lumio/src/store/canvasStore.ts) into extensible document slices supporting architecture diagrams and cloud infrastructure.
- **Key Actions**:
  - Extract modular slices from [canvasStore.ts](file:///C:/dev/lumio/src/store/canvasStore.ts) (selection slice, history slice, view slice).
  - Externalize static templates ([templates.ts](file:///C:/dev/lumio/src/data/templates.ts)) into lazy-loaded assets.

### Phase 2: Professional Cloud & Distributed Systems Catalog
- **Objective**: Expand semantic catalogs ([catalogRegistry.ts](file:///C:/dev/lumio/src/data/catalogRegistry.ts)) and validation rules ([deterministicRules.ts](file:///C:/dev/lumio/src/utils/rules/deterministicRules.ts)) for cloud architects and infrastructure engineers.
- **Key Actions**:
  - Introduce cloud provider node packs (AWS, Azure, GCP, Kubernetes, CNCF ecosystem).
  - Enhance architecture validation rules to detect cloud anti-patterns (e.g., single-AZ database, unencrypted storage, missing load balancers).

### Phase 3: Real-Time System Simulation & Analysis
- **Objective**: Move beyond static diagrams by implementing architectural simulation engines (latency tracing, failover simulation, traffic flow analysis).
- **Key Actions**:
  - Implement simulation runtimes for distributed topology message passing and bottleneck identification.

### Phase 4: Enterprise Documentation & Code Generation Exports
- **Objective**: Provide robust export capabilities (Architecture-as-Code via Terraform/Bicep, OpenAPI specs, professional PDF/SVG documentation reports).
- **Key Actions**:
  - Extend [exportUtils.ts](file:///C:/dev/lumio/src/utils/exportUtils.ts) to support architectural code export (Terraform/PlantUML/Mermaid).

---

## 3. Prioritized Recommendations

1. **High Priority**: Refactor the monolithic [canvasStore.ts](file:///C:/dev/lumio/src/store/canvasStore.ts) and modularize large template data files ([templates.ts](file:///C:/dev/lumio/src/data/templates.ts)) to improve maintainability.
2. **Medium Priority**: Build out professional cloud architecture icon packs and validation rules to satisfy the target user persona (cloud & infrastructure architects).

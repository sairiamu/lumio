# 💡 Lumio — AI Engineering Workbench

**Lumio** is a desktop-first professional system-design and system-simulation tool for cloud architects and software engineers. Local-first, offline-capable, zero auth, and zero mobile.

---

## 🚀 Quick Start

### Clone and Run Locally
1.  **Clone the Repository:**
    ```bash
    git clone https://github.com/sairiamu/lumio.git
    cd lumio
    ```

2.  **Install Dependencies:**
    ```bash
    npm install
    ```

3.  **Run in Development Mode:**
    ```bash
    npm run tauri dev
    ```

4.  **Build the Production App:**
    ```bash
    npm run tauri build
    ```

---

## ✨ Capabilities & Status

| Capability | Status | Description |
| :--- | :--- | :--- |
| **Architecture Canvas** | Implemented | High-performance React Flow graph canvas for system architecture diagrams and cloud components. |
| **Freehand Annotation** | Implemented | Overlay drawing layer for quick notes and annotations. |
| **Component Catalog & Registry** | Implemented | Cloud provider components (AWS, Azure, GCP, Kubernetes, Generic). |
| **Semantic Validation & Rules** | Implemented | Rule engine verifying architecture topologies and detecting configuration issues. |
| **File I/O & Export** | Implemented | Local project save/load (`.lumio.json`) and export (SVG, PNG, PDF, JSON). |
| **Cloud Simulation Engine** | Planned | Traffic load, latency spikes, and failure mode simulation. |
| **AI Agentic Design** | Planned | AI-driven architecture generation and editing. |
| **IoT / Arduino / Electrical** | Deferred / Cancelled | Out of scope (focus is strictly cloud and software system design). |

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4 |
| **State Management** | Zustand |
| **Canvas Engine** | @xyflow/react, HTML Canvas API |
| **Desktop Shell** | Tauri v2 (Rust) |
| **Design System** | Drafting Desk (Orange, White, GitHub Blue) |

---

## 📂 Project Structure

```text
lumio/
├── context/                # Technical context & documentation
├── src-tauri/              # Rust-based native Tauri v2 desktop shell
├── src/                    # React frontend source code
│   ├── app/                # Application shell and routing
│   ├── design/             # Design tokens and themes ("Blueprint" / "Vellum")
│   ├── domain/             # Pure TypeScript domain models
│   ├── features/           # Feature modules (canvas, catalog, inspector, simulation, etc.)
│   ├── platform/           # Tauri platform adapters
│   └── shared/             # Shared utilities and types
└── package.json            # Node dependencies and scripts
```

---

## 📄 License & Contribution
Open-source desktop application built for cloud architects and software engineers.

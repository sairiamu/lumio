# ADR 0014: Portable Lumio Pack Archives

- **Status**: Accepted
- **Date**: 2026-12-09

## Context

Projects are now folder based, so moving a project requires a single transport artifact that can retain the entire folder tree, including future user content such as specs, docs, and assets.

## Decision

Use the Rust `zip` crate in the Tauri backend to export a `.lumiopack` ZIP and to stage imports. Export omits `.git`, `node_modules`, `.DS_Store`, and `*.tmp`. Import rejects unsafe paths and symbolic links, limits archives to 5,000 entries, 50 MB per file, and 200 MB total uncompressed, and requires root `lumio.json`. It extracts only into a fresh staging directory. The frontend then runs the canonical project manifest/design/layout validators before moving the folder into `~/Lumio`.

If a staged manifest project ID already exists in the local projects folder, the user chooses to open that project or import a copy with a fresh UUID and folder name.

## Consequences

- Archive parsing and filesystem extraction are isolated from the web UI and run in Rust.
- Imported archives are treated as untrusted input and are never extracted over an existing project.
- The Rust crate adds a small runtime dependency for ZIP support; compression uses DEFLATE.

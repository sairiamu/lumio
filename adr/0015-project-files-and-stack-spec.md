# ADR 0015: Project Files and Stack Specification

- **Status**: Accepted
- **Date**: 2026-12-09

## Context

The `.lumio` directory should explain its system to people and AI agents while keeping the architecture as the single source of truth. Optional files should remain ordinary files that can be managed without changing the canvas model.

## Decision

New projects receive an `about.md` brief with Overview, Goals, Non-goals, Users, Constraints, and Open questions headings. The Project Files panel edits the brief and copies user selected files into `docs/`, `specs/`, or `assets/`. It lists files in those directories, opens them with the operating system, and offers removal only after confirmation. Attached files are copied so the original remains untouched. Optional directories are created on first use.

`specs/stack.json` has schema version `1.0`, arrays for `languages`, `frameworks`, `datastores`, and `infrastructure`, plus freeform `notes`. Entries identify their corresponding architecture component with required `nodeId`; optional name, version, and notes fields add context. Validation checks each referenced node id against design components. The file does not duplicate node structure or simulation data. Unknown fields are preserved.

Project duplication is available from the dashboard and command palette and uses the existing storage service. It copies project contents and files and issues a new UUID project ID.

## Extension points

The brief, stack spec, and file service leave room for later documentation helpers and integrations. This decision does not add AI generated documents, `AGENTS.md` generation, Git integration, or template integrations. Those require separate decisions and must keep user-authored files intact.

## Consequences

- Project descriptions and supporting docs travel with the `.lumio` directory and its pack exports.
- Stack references remain linked to architecture by node ID rather than creating a second architecture model.
- Users can inspect and manage ordinary files without granting Lumio ownership of unrelated root files.

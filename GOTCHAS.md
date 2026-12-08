# Lumio Gotchas & Discoveries

- **Looks like a source file, but is generated**: `src/design/tokens.css` and the theme CSS are build outputs. Change the source JSON under `src/design/tokens/`, then run `npm run tokens:build`; do not resolve or edit generated CSS by hand.
- **Looks like separate feature branches, but are stacked**: Round work branches may contain earlier branches. Check `git branch --merged <branch>` or `git merge-base --is-ancestor <earlier> <later>` before merging so contained work is not merged twice.

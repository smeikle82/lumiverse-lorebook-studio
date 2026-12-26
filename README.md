# Lorebook Studio

A content-first alternative editor for Lumiverse's native lorebooks, built as an independent Spindle extension. **Development preview 0.1.0 — Stage 1, not a replacement for the native editor yet.**

## Install for live testing

Install this repository's **dev** branch through Lumiverse's Spindle extension manager:

- Repository: https://github.com/smeikle82/lumiverse-lorebook-studio
- Branch: `dev`
- Identifier: `lorebook_studio`
- Permission: `world_books`

The manifest and dependency-free build files are committed. No local build is needed. The existing API Probe on `test` has a different identifier and can coexist. Use the **Lorebook Studio** drawer tab (or Ctrl+K → Lorebook Studio), then **Open workspace**. The workspace uses the documented system modal placement sized to the viewport, not a patch to Lumiverse's native editor.

## Core editor

- Single lazy-loading tree organized by native book and entry folder labels; all-library search (names, text, keywords, folder and tags), enabled/disabled and activation filters.
- Large plain-text editor, compact title/status/strategy/keywords, independently scrolling collapsible inspector and navigation, focus mode and resizable panes.
- Native book and entry CRUD; new entries deliberately start disabled. Book folder assignment follows creation and is independently verified. Destructive actions require explicit confirmation.
- Sparse revision-conditioned entry updates after a 600 ms pause, explicit Save / Ctrl+S, independent native read-back, conflict review, and preserved edits during requests. No mutation on selection.
- Native backend token count with an explicit editable tokenizer model ID (default gpt-4o-mini, not inferred from the active connection). Unknown counts are not faked.
- Native world-book events and explicit Refresh; on reopen refresh cached and draft books. Account-scoped pane widths/model and best-effort recovery records use Spindle userStorage, not a second lorebook database. Recovery records contain only changed fields and native IDs/revision; restore is an explicit review, never an automatic write. Copy recovery text if storage fails. Do not discard a recovery record while its originating tab is still editing.
- Native editor remains available outside Studio. No direct REST or database access, no generation, no automatic reindex or attachment changes. The vector flag is an explicit entry setting; native indexing may follow the host's behavior.

## Test safely

This is the first real editor build. Use **disposable, unassociated books** and disabled entries first. Follow [Stage 1 live checklist](docs/STAGE-1-TEST.md). Confirm the layout, native read-back, event synchronization, concurrency and removal on your Lumiverse version before using valuable RP lore.

See [parity status](docs/PARITY.md) for known gaps and deferred stages. Host API inspection used Lumiverse staging `c22db50e6ea19fbede3457918769114452ce17a5`, with prior probe evidence at `d410162d`. The host still ignores greeting-exclusion writes; the control is read-only and clearly labeled.

## Development

Node 20+; no npm dependencies.

```sh
npm run check
```

Source: `src/model.js` (field mapper/draft logic), `src/backend.js` (user/session-scoped allowlisted RPC), `src/frontend.js` (workspace). `npm run build` concatenates shared code into each standalone entry in `dist/`, avoiding runtime imports or external assets. Commit regenerated files with source changes.

`main` remains reserved for approved releases. `test` preserves the API probe. Live acceptance is pending; do not merge automatically.

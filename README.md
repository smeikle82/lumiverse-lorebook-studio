# Lorebook Studio

A content-first alternative editor for Lumiverse's native lorebooks, built as an independent Spindle extension. **Stage 1 preview 0.1.5 — approved for main; not yet a full replacement for the native editor.**

## Install

Install this repository through Lumiverse's Spindle extension manager:

- Repository: https://github.com/smeikle82/lumiverse-lorebook-studio
- Branch: `main` (approved builds), or `dev` (development and testing)
- Identifier: `lorebook_studio`
- Permission: `world_books`

The manifest and dependency-free build files are committed. No local build is needed. The existing API Probe on `test` has a different identifier and can coexist. Use the **Lorebook Studio** shortcut on the latest mounted chat message, or the **Lorebook Studio** drawer tab (or Ctrl+K → Lorebook Studio), then **Open workspace**. The shortcut uses native message injection and requires no additional permissions. It sits to the left of Resolve Actions and Regenerate Tracker when they share the same message row; on older hosts or empty chats, use the drawer. The workspace uses the documented system modal placement sized to the viewport, not a patch to Lumiverse's native editor.

## Core editor

- Single lazy-loading tree organized by native book and entry folder labels; all-library search (names, text, keywords, folder and tags), enabled/disabled and activation filters.
- Large plain-text editor, compact title/status/strategy/keywords, independently scrolling collapsible inspector and navigation, focus mode and resizable panes.
- Book management lives in the book row’s three-dot menu (also accessible by right-click), without replacing the current entry editor. Native book and entry CRUD; new entries open immediately as Untitled, with blank title, content and keywords, and deliberately start disabled. Book folder assignment follows creation and is independently verified. Destructive actions require explicit confirmation.
- Entry right-click and hover three-dot menus: duplicate in the current book, copy to another book, move within the current book’s folders, and confirmed delete. Copies use new native IDs, remain disabled, retain supported entry fields and report omissions or read-back mismatches; opaque extension metadata, existing vector embeddings and unsupported fields are not cloned. No copy-delete move between books.
- Sparse revision-conditioned entry updates after a 600 ms pause, explicit Save / Ctrl+S, independent native read-back, conflict review, and preserved edits during requests. No mutation on selection.
- Native backend token count with an explicit editable tokenizer model ID (default gpt-4o-mini, not inferred from the active connection). Unknown counts are not faked.
- Native world-book events and explicit Refresh; on reopen refresh cached and draft books. Account-scoped pane widths/model and best-effort recovery records use Spindle userStorage, not a second lorebook database. Recovery records contain only changed fields and native IDs/revision; restore is an explicit review, never an automatic write. Copy recovery text if storage fails. Do not discard a recovery record while its originating tab is still editing.
- Native editor remains available outside Studio. No direct REST or database access, no generation, no automatic reindex or attachment changes. The vector flag is an explicit entry setting; native indexing may follow the host's behavior.

## QA status

Version 0.1.5 passed all **52 automated tests** and desktop/mobile Chromium QA in [run 51997005480](https://github.com/smeikle82/lumiverse-lorebook-studio/actions/runs/51997005480), covering the chat shortcut and entry context actions, copy verification, source preservation, folder moves and confirmed deletion. Tests use a simulated host. The owner approved promotion to main.

Version 0.1.3 passed all **45 automated tests** and real-browser Chromium QA in [run 51990607270](https://github.com/smeikle82/lumiverse-lorebook-studio/actions/runs/51990607270). The owner approved the updated creation workflow on their live installation. Broader live-host acceptance is still ongoing.

Version 0.1.1 expands automated verification from 18 to **41 passing tests** (18 core/command tests and 23 frontend integration scenarios). The integration suite runs the actual built frontend and backend dispatch against a synthetic native host, exercising UI events, draft saves and recovery, CRUD, filtering, long text, conflict handling, token failure and responsive pane state. It is not a pixel-layout test.

Seven reproduced regressions were fixed: keyboard saving before keyword blur, explicit save during an in-flight write, inline toggling replacing the content editor, opening panes from Focus, stale error after reverting a failed draft, stale search status after clearing, and simultaneous narrow-screen overlays. Read-only metadata and saved-state indicators also refresh correctly. Search loading and desktop pane width handling were tightened.

The Playwright Chromium smoke test runs in a read-only GitHub Actions QA workflow. Both CI jobs passed in [run 51987826858](https://github.com/smeikle82/lumiverse-lorebook-studio/actions/runs/51987826858), including desktop and narrow-screen layout, keyboard saving, large input, search and conflict handling against the synthetic host. See [QA report](docs/QA-0.1.1.md).

## Test safely

This is the first real editor build. Use **disposable, unassociated books** and disabled entries first. Follow [Stage 1 live checklist](docs/STAGE-1-TEST.md). Confirm the layout, native read-back, event synchronization, concurrency and removal on your Lumiverse version before using valuable RP lore.

See [parity status](docs/PARITY.md) for known gaps and deferred stages. Host API inspection used Lumiverse staging `c22db50e6ea19fbede3457918769114452ce17a5`, with prior probe evidence at `d410162d`. The host still ignores greeting-exclusion writes; the control is read-only and clearly labeled.

## Development

Node 20+; no npm dependencies for the production build or core/DOM tests.

```sh
npm run check
```

Optional real-browser test (Python 3.12 + Playwright in a development environment):
```sh
python -m pip install playwright==1.62.0
python -m playwright install chromium
npm run test:browser
```

Source: `src/model.js` (field mapper/draft logic), `src/backend.js` (user/session-scoped allowlisted RPC), `src/frontend.js` (workspace). `npm run build` concatenates shared code into each standalone entry in `dist/`, avoiding runtime imports or external assets. Commit regenerated files with source changes.

`main` is reserved for approved builds, `dev` for further development and testing, and `test` preserves the API probe. Promote changes from `dev` to `main` only after approval.

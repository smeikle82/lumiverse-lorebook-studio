# QA report — Lorebook Studio 0.1.1

## Executed

- `npm run check`: clean build, both entry syntax checks, **41/41 tests passed**.
- 18 original core and command tests; 23 integration tests use the actual generated frontend `setup(ctx)` and actual backend `dispatch` with an account-scoped synthetic native API, simulated message bridge and deterministic DOM fixture. No real lore or user accounts.
- Python browser test source compilation passed. Attempted Chromium launch failed because the local Playwright browser executable was not installed; no browser or visual result is claimed.
- The real-browser suite and GitHub Actions workflow are available for repeatable desktop/narrow viewport CSS checks. CI execution is separate from local results.

## Reproduced and fixed

| Regression | Fix |
|---|---|
| Keyword edits not recorded until blur; Ctrl+S could miss them | Array inputs record input events immediately. |
| Save during pending write waited for the next autosave debounce | Explicit save flushes any newer dirty fields when the current write settles. |
| Inline enable toggle rebuilt selected content, resetting selection/undo | Update the status selector without replacing the writing surface. |
| Selecting Library or Settings from Focus could hide rather than open the target pane | Direct pane toggles now exit Focus and show the requested pane. |
| Reverting a failed draft to baseline retained a stale error | Clear error when no local changes remain; reconcile any known server version. |
| Clearing search kept the previous completion status | Reset search status and suppress unnecessary disclosure-triggered load fan-out while searching. |
| Narrow screens allowed both side panes to overlap | Mutually exclusive overlays, viewport resize handling, and desktop width clamp. |

Other improvements: preserve confirmed Saved status across same-revision refreshes, refresh read-only native metadata/vector state, add model input validation, and show model preference on late load.

## Integration coverage

- Launcher, lazy tree, no native writes on browsing, Focus and inspector state, retained editor identity and selection, resize persistence, narrow viewport state.
- Search across unloaded books, text and tags, activation filters, selection.
- Long multiline text (50,000+ characters), exact whitespace/macros, sparse patches and UID/opaque metadata preservation.
- Explicit/keyboard/debounced saves, typing while requests are pending, rapid entry switching, delayed RPC and failed read-back.
- Native clean update, stale revision conflict, explicit Use server/Reapply actions, deleted-entry recovery, no automatic recreation.
- Native book/entry CRUD, canceled confirmation, cascade, incomplete-list protection.
- Conditional inspector fields, combined activation, nullable clearing, blocked greeting exclusion.
- Failed tokenizer and model change, recovery persistence and explicit review after extension reload, retry and cleanup.

## Still requires real host/browser verification

- Pixel-level layout, accessibility and actual browser-native undo/keyboard behavior; the Node DOM fixture does not implement rendering or undo.
- Native Spindle modal placement/chrome, permissions, native event delivery/reconnect and exact host field round trips on installed Lumiverse.
- Actual native tokenizer parity, atomic deletion limitations and all pre-existing Stage 2/3 parity gaps.

Initial owner review should be limited to installation, workflow/layout preference and a disposable entry round trip. Do not require the owner to rerun every mocked test.

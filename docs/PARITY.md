# Stage 1 parity tracking

Authority: owner-supplied Lorebook Studio PRD v1.0 and handoff (2026-12-26). This document tracks implementation rather than replacing the requirements. No row has been marked live-verified by Studio until the owner tests it.

| PRD IDs | Development status |
|---|---|
| LIB-01, LIB-10 | Native frontend full-list adapter + backend count/identity checks; lazy expansion, folder hierarchy, cross-book text search and status/method filter. Search runs across loaded/all books as needed; association filters and advanced sorting deferred. Large-library host verification pending. |
| LIB-02, LIB-03, LIB-06, LIB-11 | Native CRUD, folder post-create workaround, inline enable toggle; destructive actions confirm scope and preflight current revision/count. Native delete API not atomically revision-conditioned (GAP-04). Live round trips pending. |
| LIB-04–05, LIB-07–09 | Individual native entry folder/tag editing, single-entry duplicate/copy (supported fields only), same-book folder move, and context menus implemented. Copies always start disabled and are verified by native read-back; cross-book move, specialized folder actions and bulk operations deferred. No copy-delete move. |
| ENT-01–06, ENT-08–14 | Explicit allowlist, inspector sections, conditional controls; exact text/array/null handling; combined activation preserved. Native writable positions 0,1,2,3,4,7,8 exposed; other existing values preserved but not selectable. Built-in markers from PRD. Verify all round trips on target host. |
| ENT-07 / GAP-03 | Read-only, host still ignores exclude_greeting true. Do not treat as working. |
| ENT-15–17 / GAP-02 | Read-only native identity, timestamps, revision, extension data, vector status. Never replace unknown extensions; scoped metadata mutation and full vector lifecycle deferred. |
| TOK-01 / GAP-10 | Backend native count shape normalized; explicit model field; parity with native display pending. TOK-02 deferred. |
| INT-01, INT-02 | Supported viewport-sized host modal and drawer launcher, event-driven refresh with explicit Refresh. Actual native UI sync, reconnect, modal sizing and event coverage require live testing. Native editor handoff is Stage 3 (GAP-09). |
| BULK-01–05, ASC-01–04, SET-01 | Stage 2+ — not implemented; Entry Manager disabled/labeled. GAP-04, GAP-07, GAP-08 remain. |
| VEC-01–02, DIAG-01–02 | Entry status read-only; vector flag supported, no reindex, conversion, diagnostics or book summary. GAP-06 remains. |
| IMP-01, EXP-01–02 | Deferred, GAP-05. Recovery text is NOT native export. |
| INT-03 | Full-screen focus and collapsible/resizable panes implemented. Quick-edit, pop-out, tabs/split/editor utilities and advanced keyboard navigation remain. |

Other Stage 1 refinements: persisted last selection, expanded folders, mode and filters; richer conflict diff and per-field selection; stronger credential lifecycle/reconnect tests; performance/virtualization and responsive polish. Draft storage is best-effort and not guaranteed if the network or host crashes before the recovery write completes. Recovery is per account, with unique record IDs; do not review/discard records from an active concurrent session. Current recovery UI displays a truncated conflict preview and full changed fields via Copy/recover or stored Recovery text.

Validation: dependency-free build, syntax checks, 41 Node tests (18 core and 23 frontend integration) using a synthetic host. Both Chromium desktop and narrow-screen smoke scenarios passed in GitHub Actions run [51987826858](https://github.com/smeikle82/lumiverse-lorebook-studio/actions/runs/51987826858). The host was simulated; no live Lumiverse persistence or visual integration test was performed.

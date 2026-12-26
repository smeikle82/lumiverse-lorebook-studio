# Lorebook Studio API Probe (test branch)

Disposable compatibility experiment for Lumiverse/Spindle, **not** the production Lorebook Studio editor. This branch is intentionally isolated from main.

## Install and run

1. In Lumiverse's Extensions panel, enter `https://github.com/smeikle82/lumiverse-lorebook-studio`.
2. Select the **test** branch in the installation branch selector (do not use main).
3. Install/enable the extension and grant **world_books** permission. Reload the frontend if necessary.
4. Open the **Lorebook API Probe** drawer tab (or find the tab with Ctrl+K).
5. Click **Run compatibility tests** once, keep the browser tab connected, and wait for the cleanup result.
6. Click **Select JSON report** and copy the entire report. Send the JSON back for analysis. A failed individual field test is useful evidence, not necessarily a reason to stop the run.

There are no build steps or dependencies; `dist/backend.js` and `dist/frontend.js` are the hand-authored, install-ready entry points.

## What this verifies

- Read access, two disposable books, book metadata and folder creation/update.
- Entry CRUD, pagination, native UID, and every writable native entry field, with explicit backend-versus-frontend persistence evidence.
- Primary and secondary keywords, content, comment, disabled/constant/vectorized flags, scan settings, greeting exclusion, timing, priority, position/depth/role/order, probability, recursion, inclusion group settings, organization (folder/tags), outlet and named marker fields, and extension metadata.
- Fresh revision updates, stale revision rejection, and preservation on partial patches.
- Batch update and rollback on a stale revision.
- Cross-book copy using exposed fields (a new identity; **not** atomic native duplicate/move).
- Disabled vectorized fixture's observable index status only. No embedding requests, active vector entries or reindexing.
- Entry deletion, book deletion and cascading child deletion with independent read-back.

Each result is PASS, FAIL, ERROR, SKIP or INFO. PASS can mean the independent frontend read verified a field even if the backend DTO omitted it, or that backend read-back alone verified it; see the detail/evidence. A differing frontend value is a failure. SKIP means unverified or unavailable, not supported. The report captures the live server's version/commit when the version API is available.

## Safety / scope

- The extension does nothing until explicitly run. No generation, activation, global selection, provider call, or attachment changes. Existing books' contents are not included in the report.
- Every fixture is created with a unique run ID in its name and metadata. A backend ownership guard checks fixture IDs and the marker before mutation/cleanup. The frontend sends observations only, not write targets or arbitrary mutation input.
- A per-user backend lock prevents concurrent runs. A disconnected frontend snapshot times out after 15 seconds; the backend continues toward cleanup.
- Cleanup runs in a finally block and deletes only IDs returned by this run's own create calls, after checking the metadata marker. If a server/runtime crash or failed deletion leaves a fixture behind, inspect the exact `[Lorebook Studio Probe]` name/ID listed in the report or server log; do not mass-delete unrelated data. A create with a lost response may require manual inspection by exact name. As a precaution, run with no RP generation in progress.
- Do not edit, attach, or populate probe books while the test is running. The extension will delete books it created and all their entries on cleanup.

## Known limits / next step

The current documented Spindle world-books surface does not expose native duplicate/move/reorder, native folder bulk management, native import/export or book-level vector reindex/diagnostics methods. These are explicitly reported as skipped rather than bypassing the extension boundary. Association/activation, token reporting and UI interoperability also need additional focused testing. This probe is designed to establish the next PRD's supported API vs. upstream gaps, **not** claim full feature parity.

Source baseline inspected: [Lumiverse staging tree c22db50](https://github.com/prolix-oc/Lumiverse/tree/c22db50e6ea19fbede3457918769114452ce17a5), in particular the backend world-books DTO/service, frontend domain API and `world-books` developer docs. The live report is authoritative for your installed version.

## Local checks

```sh
npm run check
npm test
```

Mock tests cover happy path, missing DTO fields vs. lost writes, failed frontend snapshot, partial creation failure, failed cleanup and progress-delivery failure. They are not a live Lumiverse integration test.

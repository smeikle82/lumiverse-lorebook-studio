# Lorebook Studio API Probe v0.2.0 (test branch)

Disposable compatibility experiment for Lumiverse/Spindle, **not** the production Lorebook Studio editor. This branch is intentionally isolated from main.

## Install or update and run

1. In Lumiverse's Extensions panel, install or update `https://github.com/smeikle82/lumiverse-lorebook-studio` on the **test** branch.
2. Enable the extension and grant **world_books**. The new **characters** and **personas** permissions are optional for the second test group; grant them if you want to verify attachments.
3. Open **Lorebook API Probe** in the drawer (or find it with Ctrl+K). Verify that the header indicates **v0.2.0**.
4. To include the new association tests, select **Include character/persona attachment tests**. This creates and removes a disposable character and a non-default persona. It does not open a chat, switch personas or modify any existing card.
5. Click **Run compatibility tests** once. Keep the browser connected and wait for the cleanup result.
6. Click **Select JSON report**, copy the entire report, and send it back for analysis.

There are no build steps or dependencies; `dist/backend.js` and `dist/frontend.js` are the hand-authored install-ready entry points.

## What's new in v0.2.0

- Valid built-in marker identifiers (`chat_history`, `char_description`, `scenario`), with marker position 7, a separate position-4 clearing test, and clear/restore tests for markers, outlets, folders, tags, secondary keys, role and scan depth.
- Boolean normalization for native numeric 0/1 values. The original **exclude_greeting** true-write checks are retained: a numeric zero does not count as true.
- Book folder direct-create observation and an explicit create-then-update workaround check. The known dropped folder is an INFO result; the workaround must still pass.
- Namespaced extension metadata addition and removal, including preservation of sibling metadata and native marker/outlet fields.
- Batch ordering, order-value read-back, and per-entry keyword/folder/tag patching.
- Independent cross-book copying through portable fixture JSON, with a new identity. This is **not** native import/export or atomic move.
- Backend and frontend token count using the same synthetic text and explicit model (`gpt-4o-mini`). No saved provider connection or LLM generation required; tokenizer setup/fallback can affect exactness.
- Frontend observations of fixture-specific world-book/entry update events and discovery of the native lorebook editor modal in the host catalog (not invocation or confirmation of visual refresh).
- Read-only global association checks before/after; existing book IDs are not logged.
- Optional disposable character and non-default persona attachment creation, replacement and removal, with read-only active/default persona checks and separate verified cleanup.

The original entry field coverage, CRUD, pagination, UID, per-field frontend/backend comparisons, revision conflict, partial update preservation, transactional batch rollback and automatic cleanup remain in place.

Each result is PASS, FAIL, ERROR, SKIP or INFO. PASS can mean the independent frontend read verified a field even if the backend DTO omitted it, or that backend read-back alone verified it; see the detail/evidence. A differing frontend value is a failure. SKIP means unverified or unavailable, not supported. INFO describes observations or a known limitation, not a successful write. The report records the live server's version/commit when available.

## Safety / scope

- Does nothing until explicitly run. No generation, active vector entry indexing, actual reindex, global writes, RP changes or provider requests. We only count supplied synthetic text.
- Each fixture has a unique run ID in its name and an ownership marker. Backend checks the returned fixture ID and marker before mutation/cleanup; frontend sends observations only.
- Optional character/persona tests ask for explicit selection and skip when relevant permissions are unavailable. Never create a default persona, switch the active persona, launch a chat or attach existing books/cards.
- The extension never sweeps by prefix. Only created IDs are deleted; association fixtures are deleted before books, and the remaining book entries are checked for cascade deletion.
- A per-user backend lock prevents concurrent runs. A disconnected frontend snapshot times out after 15 seconds; backend continues toward cleanup.
- If the runtime crashes or deletion fails, inspect the exact `[Lorebook Studio Probe]` names/IDs in the report or server log. A lost create response may require manual inspection of the exact name. Run with no RP generation in progress and do not edit or populate probe fixtures while they exist.

## Known limits / next step

The live 0.1.0 run on staging commit `d410162d` found that the backend's book create drops folder, although explicit folder update persists; `exclude_greeting` true writes did not persist; and two marker tests used invalid IDs. The 0.2.0 probe addresses the test mistakes without hiding genuine missing functionality.

Native import/export formats and archives, identity-preserving duplicate/move, native bulk folder actions, book-level vector reindex, full diagnostics and token-report UI are not exposed by the inspected world-books Spindle surface. A new chat cannot be created via the documented chat CRUD surface, so chat association and activation diagnostics are still skipped rather than modifying a real RP. Global mutation is intentionally not tested. Native visual editor interoperability needs a separate manual test. Do not interpret a workaround or event-observation PASS as an implementation of a missing native operation.

Source baseline: [Lumiverse staging d410162d](https://github.com/prolix-oc/Lumiverse/tree/d410162d), world-books service/backend DTO, frontend domain API, Spindle host surfaces, and developer docs. Live results remain authoritative for the installed version.

## Local checks

```sh
npm run check
npm test
```

Mock tests cover the original six behavior paths plus integer booleans versus genuinely lost writes, valid marker inputs, bulk ordering/namespace/diagnostics, optional association ownership/cleanup, missing permissions and partial cleanup failure. Mock tests are not live Lumiverse integration tests.

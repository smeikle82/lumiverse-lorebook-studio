# Live acceptance checklist — 0.1.3 dev

The automated suite now covers the core and frontend event paths listed below (see [QA report](QA-0.1.1.md)). This is a live-host compatibility checklist, not a request that the owner repeat every automated scenario manually. For initial owner review, install the branch, open the workspace, judge layout/workflow, verify a disposable entry round trip and report unexpected behavior. Additional cases are for targeted investigation only.

Record host version/commit, browser/desktop, observed result and screenshots/errors. Do not use real RP books for first testing.

## 1. Launch and layout (AC-01–05)

- Install branch dev, grant world_books, open the drawer and workspace; verify full available viewport and theme, independent scrolling, inspector closed on initial open, no unexpected page scrolling.
- Create a uniquely named temporary **unattached** book with folder and description; confirm in native editor.
- Create two entries using New entry and + Entry (no popup; Untitled, blank title/content/keywords, disabled, title focused); write multiline lore, macros, quotes, and a long entry (50,000 characters). Open/close inspector and focus while typing; content, selection and undo should survive focus toggles. Resize both panes, reopen, and check widths.
- Create a second book and folder. Search for a unique keyword/content/tag across books; confirm counts and results. Test enabled/method filters. Narrow window: both side panes must be reachable and dismissible.
- Select another entry rapidly while a save is pending; no stale response is attributed to the wrong entry.

## 2. Native persistence (AC-07–10, AC-14–15)

- Change title, content, keywords, enabled, activation strategy and inspector fields one at a time. Compare with native data after save. Try combined activation on a disabled entry only. Verify whitespace, 0, false, null and empty arrays; ensure unknown extension metadata and UID unchanged.
- Test marker position 7 and valid marker side, outlet position 8; clear and restore. Greeting exclusion should be visibly blocked.
- Watch token count for explicit known model, then another model; compare with native count, noting approximation.
- In a second browser/session, edit the same entry in native editor while Studio has a draft. A revision mismatch must be presented as conflict, with local and server fields; never silently overwrite. Test Use server and Reapply local fields separately.
- Modify a clean entry in native editor; Studio should update on event/refresh. Delete a dirty disposable entry externally; the draft must remain copyable and no record should be recreated.
- Disconnect network during editing; error/draft must remain visible. Reconnect, Refresh and resolve; check stored Recovery records and explicit review. Closing should keep unresolved drafts; verify no cross-account exposure if using multiple accounts.

## 3. Destructive operations and cleanup (AC-07, AC-18)

- Confirm cancel leaves data unchanged. Delete one disposable entry; native read-back should show absence. Try confirmation while changing the entry from another browser.
- Delete temporary book with multiple entries; verify count and cascade in native editor. Preflight is best effort, not an atomic revision-conditioned delete; do not test against valuable books.
- Confirm no real chat, settings, associations or unrelated lore have changed.
- Test a revoked permission or unavailable host API; expect visible error, not silent success. Remove leftover recovery records after verifying native data and manually clean remaining synthetic books.

## Gate

Report layout problems, save behavior, conflicts, event refresh and relevant logs before proceeding to Stage 2. A successful mocked test or API probe is not live editor acceptance.

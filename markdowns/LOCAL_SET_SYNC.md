# Local strength-set sync — 3 December 2026

This increment covers creating strength sets and reading recent training records. It does not implement general offline writes, full replication, background uploads after closing the browser, or offline app relaunch.

## Flow and ownership

`app.js` prepares the stable draft retry ID, then `local_sets.js` commits a command to IndexedDB. That single command is both the local record and its upload intent. Only after transaction completion does the form clear. History and Pages merge pending commands with cached server reads. Upload acknowledgement is persisted separately and canonical server IDs prevent duplicate confirmed display. Commands already found in a refreshed server read are pruned.

Commands and read snapshots carry the authenticated draft scope. Uploads include X-FitnessOS-Account; the Python handler compares it to the current authenticated account before saving. Two tabs may submit the same ID, so the server's existing idempotency check remains authoritative. A lost response preserves that ID for retry. Invalid commands remain visible for correction; unknown outcomes are not discardable as rejected records.

IndexedDB stores private records in this browser profile, without application-level encryption. Sign-out clears confirmed commands and cached reads, but first requires resolving pending/rejected commands. A concurrent tab's newly pending command is preserved rather than deleted. Storage eviction or clearing browser data can lose unsynced commands. JSON exports require resolving the queue first. No photo data or auth tokens enter this store.

## Interface

- Settings → Your name stores a display name in the existing revisioned workspace.
- Set sync shows pending uploads, server rejection details, retry, Copy to editor and explicit dismissal of rejected entries.
- Saved on this device means an IndexedDB transaction completed, not that Supabase acknowledged the set.
- Uploads confirmed describes this set queue only. Other record types and other devices are not covered by that label.
- Cached training reads render immediately when present and refresh after 30 seconds on use. This is not a complete historical mirror. History Refresh explicitly invalidates training snapshots.
- Pages live set blocks show eight available records and offer filtered logging and Use again. Historical snapshots are not converted into live records.

## Acceptance still required

Use fictional data on a disposable account/database:

1. Save a set, verify pending then confirmed, reload and compare the server row.
2. With a loaded app, disconnect networking, save multiple sets, navigate History/Pages, and reload once connectivity is restored. Verify each set reaches the server once.
3. Lose a response after the server write; retry and confirm one row for its request ID.
4. Open two tabs, submit/retry and sign out. Verify account isolation and that no pending command is silently discarded.
5. Test denied/full IndexedDB, expired authentication, invalid input and a finished workout session. Preserve drafts or show a rejected command, never a false server-save confirmation.
6. Verify queued sets block incomplete exports/restores; after upload, export and restore a disposable account.
7. Check Ctrl+Shift+K in the actual browser and from editable Pages; check the logo, chevrons, emoji background, home statistics and display-name persistence on desktop and OnePlus Chrome.

Automated coverage includes lost responses, repeated flush calls, reload recovery, stable IDs, isolated stores, rejected-command continuation, local write failure, pending record filters, the real form handler, backend account mismatch and display-name validation. Real IndexedDB/browser acceptance was blocked by tool/browser restrictions, and six existing HTTP tests were blocked by WinError 10013. No production deployment was performed by this increment.

## Later stages

Extend commands to meals/journal only after equivalent failure tests. Pages need per-block revisions/conflict recovery before joining a durable queue. A future voice console should generate validated, reviewable actions and execute them only after confirmation through shared commands. Predictive strength, hypertrophy research and adaptive reminders need separate datasets, baselines and outcome evaluation; none is implemented here.

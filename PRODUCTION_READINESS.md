# Random Hangout production readiness

Last reviewed: 2026-12-26

This document tracks implementation and verification separately. A passing CI run is not evidence that authenticated, multi-account production workflows have passed.

## Baseline

- [x] Main branch is on the event-host permission release.
- [x] Latest production deployment reports READY.
- [x] Existing Validate and CodeQL workflows pass on the baseline commit.
- [x] Existing session revocation, permission, payment audit and regression tests are present.
- [ ] Authenticated browser-based two-account acceptance is not yet evidenced.
- [ ] Cross-device/mobile visual QA is not yet evidenced.

## Workstreams

### A. Functional verification

- [ ] Invitation: link prefill, manual code entry, expired/replaced links, invalid codes and account switching.
- [ ] Events: member-created event ownership, event-host controls and group-host override.
- [ ] Guests: RSVP, plus-ones, guest removal, check-in and attendance recalculation.
- [ ] Finance: payment evidence, pending/confirm/reject, edits, expense audit, deletion and derived totals.
- [ ] Polls: creation, duplicate/invalid options, voting, result visibility and host moderation.
- [ ] Chat: access, scroll, replies, editing window, reactions, unread state and cross-user refresh.
- [ ] Account/group: logout, session revocation, account deletion, leave group and ownership transfer.
- [ ] Completed events: host corrections remain possible and derived summaries recalculate.

### B. Security hardening

- [x] Server-side group/event authorization and session revocation are covered by source/unit tests.
- [x] Account deletion anonymizes event ownership, poll/finance actors, chat identities, profile/review keys and per-user alert/read-state keys.
- [x] Existing account-subject invitation attempt limiting is present.
- [x] Add a second invitation rate-limit dimension using Vercel's single-IP forwarded header and HMAC-only storage; raw IP addresses are not persisted. The per-network threshold is intentionally higher to account for shared NATs.
- [ ] Complete an API authorization and data-exposure review for every action type.
- [ ] Migrate from inline script/style execution to nonce/hash-based CSP after the report-only inventory is reviewed.
- [ ] Review OAuth state/redirect handling, cookie flags, origin validation, upload boundaries and error logging.

### C. Database reliability

- [ ] Inventory every DDL statement and the tables/columns required by each API route.
- [x] Add ordered, versioned, idempotent migration modules, a migration ledger and an explicit npm run db:migrate runner.
- [ ] Execute migrations against a disposable/non-production database, verify backup/restore and rollback procedures, then remove request-time schema bootstrap in a later release.
- [ ] Back up and reconcile production data before any schema or JSONB model change.
- [ ] Assess normalization of high-write chat, payment/audit, expense, guest/attendance and task records. Do not migrate without production data profiling and rollback tests.

### D. UI/UX and accessibility

- [ ] Run real desktop, tablet and mobile viewport checks.
- [ ] Check keyboard navigation, visible focus, labels, contrast, reduced motion and touch targets.
- [ ] Verify chat remains reachable after navigation and that its composer and scrolling work.
- [ ] Verify theme changes apply consistently to dashboard, events, chat, menus and dialogs.
- [ ] Confirm overflow, sticky navigation and safe-area behavior on narrow screens.

### E. Release gates

- [ ] Unit/regression tests pass.
- [ ] CodeQL completes successfully.
- [ ] PR review completed; merge only after checks pass.
- [ ] Vercel production deployment reports READY.
- [ ] Public route/static-asset smoke checks pass.
- [ ] Authenticated two-account tests pass using dedicated test accounts and a non-production test group/database.
- [ ] No unresolved high-severity security or data-integrity findings.

## Verification evidence (2026-12-26)

### Automated release checks
- [x] PR #45 Validate workflow passed: JavaScript syntax, inline-script parsing, dependency installation, production dependency audit and all Node.js regression tests.
- [x] PR #45 CodeQL JavaScript analysis completed successfully.
- [x] The PR preview deployment for the validated commit reports READY.
- [x] The current production deployment reports READY.

### Public production smoke checks
- [x] `/homepage`, `/manifest.json`, `/theme.js`, `/ui.js` and `/nav.js` return HTTP 200.
- [x] `GET /api/app-v2` returns HTTP 405, as required for the POST-only API.
- [x] Security response headers observed: enforced CSP, staged CSP report-only, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy and Permissions-Policy.
- [x] The runtime-log query returned no warning/error entries for the last 30 minutes; this is not a substitute for traffic-backed monitoring.

### Authenticated acceptance evidence
- [x] User-confirmed Google sign-in, dashboard load, group selection, event creation and event workspace load on staging.
- [x] User-confirmed guest RSVP persistence after refresh; the stored status is `going`.
- [x] Source-level regression tests cover event-host check-in and reject check-in by an unrelated member.
- [ ] Check-in persistence has not yet been confirmed in the authenticated staging session.
- [ ] Two-account cross-user acceptance, account switching and mobile visual acceptance remain outstanding.

### Release state
- [ ] PR #45 is not merged; production deployment and production database remain unchanged by this phase.
- [ ] Final merge/release approval and post-release authenticated smoke checks remain outstanding.

## CSP migration: staged approach

The enforced policy remains compatible with the current inline-heavy entry point. A stricter Content-Security-Policy-Report-Only header is added as an observation stage. It intentionally excludes unsafe-inline from script and style sources and must not be treated as enforcement.

Review browser CSP violation messages across login, dashboard, event workspaces, chat, settings, gallery and upload flows. Classify each inline execution/style dependency, then replace it with external assets, nonce-bearing script/style elements, or stable hashes. Only enforce a strict policy after the application has passed the complete route and interaction matrix. The current report-only stage has no remote reporting collector; browser developer tools are the observation surface.

## Migration runner usage

The migration runner is prepared but has not been executed against any database. Set DATABASE_URL to a disposable or staging Neon database, then run npm run db:migrate. Each migration is idempotent and recorded in hg2_schema_migrations after its statements complete. The runtime schema bootstrap remains in place until the runner has been exercised against a non-production database and a rollback/restore rehearsal has passed. The current index-v2 frontend calls /api/app-v2; the legacy /api/app handler has separate DDL and is not included in these v2 migrations. Confirm it has no external consumers before disabling or migrating that legacy route.

## Known constraints

Authenticated end-to-end testing requires dedicated Google test accounts and access to a non-production database. No production migration or data normalization should be attempted until a backup, migration runner, rollback strategy and reconciliation tests exist. Visual QA requires an authenticated browser session; source inspection and CI cannot substitute for it.

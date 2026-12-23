# Random Hangout development roadmap

Last reviewed: 2026-12-23

## Product principles
- Keep the playful purple/yellow visual identity and responsive hybrid navigation.
- Preserve group-scoped data and host/member permissions.
- Payments are money received; expenses are money spent.
- Dashboard and event metrics must be derived from source guest, payment, expense, and task records.
- Completed events remain host-editable for corrections. Attendance and expenditure summaries recalculate from their source records.
- Preserve original payment evidence and append audit events for submissions, confirmations, rejections, and modifications.

## Delivery phases

| Phase | Scope | Status |
|---|---|---|
| 1. Invitation and design foundation | Hybrid invite links/codes, playful styling, hybrid mobile navigation | Complete — PR #10 |
| 2. Dashboard and event workspace | Next-event panel, cross-event action centre, source-derived RSVP/check-in/task metrics, preserve completed-event editing | In progress — dashboard implementation |
| 3. Financial integrity | Immutable payment audit trail; preserve receipt evidence; record actor/timestamp for submit, confirm, reject and edits; expense categories; export; source-derived balances | In progress — audit, categories, soft-delete and CSV implemented; awaiting validation |
| 4. Group messaging | WhatsApp/Instagram-style conversation; swipe-to-reply; message edit window; reactions, attachments, unread state, pinned messages and search | Partially implemented — core chat and swipe-to-reply exist; enhancements planned |
| 5. Reliability and performance | Reduce duplicate polling, robust sync/conflict handling, accessibility, integration and authenticated multi-user tests, data migration validation | Planned |

## Phase 2 acceptance criteria
- Dashboard identifies the nearest future event that is not completed, archived or cancelled.
- Dashboard exposes outstanding tasks across active events, sorted by due date, with direct navigation to the owning event.
- RSVP, check-in, task and expenditure totals are calculated from the event records returned by the API; no duplicated metric fields are introduced.
- Host editing remains available for completed events.
- Mobile and desktop navigation remain unchanged.

## Phase 3 acceptance criteria
- Every payment state transition is appended to an audit log with actor and timestamp.
- Original receipt/transaction evidence is retained; edits append new audit records rather than overwriting evidence.
- Expense create/edit/delete actions are attributable and auditable.
- Expense categories and CSV export are available to authorized group members/hosts as appropriate.
- Totals are recomputed from non-deleted source records.

## Phase 4 acceptance criteria
- Reactions, attachments, unread indicators, pinning and search are group-scoped and permission-checked.
- Existing reply-to references, swipe-to-reply and 15-minute author-only edit policy continue to work.

## Phase 5 acceptance criteria
- Polling is consolidated or replaced with efficient conditional synchronization without losing cross-user updates.
- Conflicting writes are detected and surfaced rather than silently overwritten.
- Automated tests cover authorization, data migrations, audit integrity, and two-user event/chat flows.
- Production smoke checks and authenticated end-to-end checks are documented separately.

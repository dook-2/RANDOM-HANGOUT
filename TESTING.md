# Random Hangout validation guide

## Automated checks

The GitHub Actions workflow validates every pushed phase branch and pull request:

1. JavaScript syntax for api/*.js and root *.js.
2. Inline application JavaScript extracted from the HTML entry point.
3. Dependency installation.
4. Production dependency audit (`npm audit --omit=dev --audit-level=high`).
5. Node.js unit and regression tests in tests/*.test.js.
6. CodeQL JavaScript/TypeScript static analysis on pushes and pull requests.

Run the same checks locally from a clone with:

~~~bash
npm install
for file in api/*.js ./*.js; do node --check "$file"; done
node --test tests/*.test.js
~~~

## Manual release acceptance

Use two separate Google accounts in the same test group. Complete these checks on desktop and a mobile-sized viewport.

| Area | Test | Expected result |
|---|---|---|
| Invitations | Host shares a code and a link; second account joins | Both routes join the intended group; expired/regenerated codes fail safely |
| Dashboard | Create events with different dates and open tasks | Nearest future event is shown; task links open the correct event |
| Completed events | Host edits a completed event and corrects attendance/expense source records | Event remains editable; derived totals recalculate from the source records |
| Payments | Submit a payment with receipt, confirm/reject it, then correct amount/reference | Audit entries retain actor and timestamp; original receipt reference and original submission snapshot remain |
| Expenses | Create, edit, categorise, then delete an expense | Audit remains visible to host; soft-deleted expense is excluded from totals |
| Export | Export financial records | CSV contains only records visible to the current user; spreadsheet formula prefixes are neutralised |
| Chat | Send, reply, edit within 15 minutes, react and pin | Reply links remain valid; reactions toggle; only host can pin; author/time edit policy remains enforced |
| Chat media | Existing attachment retrieval | Previously shared images remain viewable only to current group members; **new chat media uploads are intentionally excluded from this release** |
| Unread state | Send a message from account A while account B is outside chat | B receives an unread badge; opening chat clears it |
| Search | Search for a phrase in loaded messages | Non-matching message rows are hidden without changing stored messages |
| Synchronisation | Open chat in both accounts and send/reaction/pin from either | Changed chat revision refreshes; unchanged revision returns a compact response |
| Conflict handling | Submit overlapping writes from both accounts | Version compare-and-swap retries; exhausted retries return an actionable refresh/retry message |
| Accessibility | Keyboard through search, attachment, reactions, pin controls and navigation | Focus is visible and controls have accessible names |

## Security and architecture follow-up

- API schema setup is now cached per warm serverless instance, avoiding repeated DDL round-trips on every request. It remains idempotent for cold starts; a deployment-time migration pipeline is still the preferred long-term design.
- Unexpected API/database exceptions are logged server-side and return a generic client message. Known validation and permission errors retain actionable messages. Origin rejection no longer echoes request or environment values.
- Google sign-in sessions now expire after 7 days instead of 14. This is a shorter stateless-cookie lifetime, not server-side revocation; session rotation and immediate revocation require a dedicated session table and migration.
- Keyboard focus, reduced-motion, forced-colours and coarse-pointer interaction baselines are applied globally.
- The current Content Security Policy still permits inline script/style execution because the entry point and UI inject inline code/styles. Nonce/hash enforcement must follow a separate refactor and report-only compatibility pass; removing `unsafe-inline` immediately would break current screens.
- The group/event JSONB model remains in place. Normalising high-write chat, payment/audit, expense, guest/attendance and task records requires a versioned data migration with rollback and reconciliation tests; it is not safe to do as an opportunistic UI release.
- Authenticated two-account browser tests and production database checks still require dedicated test accounts and environment secrets. CI source/unit tests do not claim those live flows are validated.

## Database and deployment notes

- Schema creation and invite-column additions use idempotent CREATE TABLE IF NOT EXISTS / ADD COLUMN IF NOT EXISTS operations. The Phase 3/4/5 work adds JSON data fields and uses the existing group JSONB store and hg2_img table; it does not require a new database migration.
- Chat image attachments are converted to JPEG in the browser and stored in the existing group image table. The API limits each encoded image to 900,000 characters and group image storage to 100 rows.
- Group writes use the existing version field as an optimistic compare-and-swap guard. A conflict is retried up to five times before returning HTTP 409.
- Production smoke checks verify that the web entry point and static assets return HTTP 200. The API intentionally rejects GET with HTTP 405 because it accepts POST only.

## Current verification boundary

CI and source-level tests do not replace authenticated end-to-end testing. A real two-account Google sign-in session and the connected production database are required to verify invitation joining, payment receipt upload/retrieval, group chat image retrieval, unread state across devices, and concurrent multi-user writes. Those live-account checks must be completed before treating the release as fully end-to-end validated.

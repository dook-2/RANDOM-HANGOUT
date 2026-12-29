# Incremental React migration

## Current boundary

The production application still uses its established vanilla JavaScript host for authentication, API requests, permissions, persistence and global navigation. React owns only explicitly mounted screen subtrees. No legacy script is removed, no API route or database contract is changed, and no screen has two rendering owners.

## Completed foundation and onboarding integration

- React and React DOM are pinned in `package.json`; Vite builds the isolated browser bundle into the ignored `react-build/` directory.
- Explicit mount adapters cover welcome/create/join, group picker, invite join and the first-group empty state.
- The legacy host supplies callbacks for authentication, group selection, creation, joining and event creation.
- The React components do not call application APIs or access session storage directly.

## Current feature increment: My Events

- `src/react/MyEvents.jsx` owns the My Events list and its responsive event-card subtree.
- The legacy host supplies the existing event records and navigation callbacks.
- Event open continues to set the active event and its Overview section; Create event continues to use the existing event-template flow.
- RSVP totals, waitlist exclusions, event status labels and host badges retain the established data semantics.
- A single React root is reused for the active My Events mount and unmounted when the host leaves the screen or replaces its DOM target.
- Existing API contracts, event persistence, permissions, server-side validation, Neon schema, chat/media and Drive integrations remain unchanged.

## Migration sequence

1. Foundation: complete.
2. Onboarding and group-selection integration: complete.
3. First feature screen (My Events): current increment; require CI, CodeQL and regression checks before merge.
4. Migrate guests/check-in and tasks, then budget/payments, chat/media and group settings as separate increments.
5. Extract shared buttons, fields, dialogs, cards, tabs, empty states and responsive navigation where repeated patterns are proven.
6. Retire legacy rendering only after each screen has equivalent behavior, authorization coverage, data-contract tests and responsive/authenticated acceptance coverage.

## Non-negotiable safeguards

- One rendering owner per screen; never let React and legacy scripts mutate the same DOM subtree.
- Keep authentication/session handling, API contracts, server-side permissions, invitation validation, Neon schema and Google Drive integration unchanged unless separately reviewed.
- Keep Vercel static/API routing intact during incremental migration.
- No database migration is part of the React work.
- Do not deploy a newly migrated screen until build, regression, responsive and authenticated acceptance coverage pass.
- Preserve existing data shape and derive displayed metrics from the same source records as the legacy screen.

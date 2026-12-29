# Incremental React migration

## Current boundary

The production application remains the existing vanilla JavaScript application. React is introduced as an isolated screen layer; no legacy script is removed, no API route is changed, and no database or authentication contract is modified in this foundation step.

## Foundation

- React and React DOM are pinned in package.json.
- Vite compiles the JSX entry into the ignored .react-build/ directory.
- mountOnboarding(element, props) is an explicit mount function. It never mounts itself and is not loaded by the current production HTML.
- The first component is the welcome/create/join screen. It receives callbacks from its host and does not call APIs or access session storage directly.
- The component owns only its local form state. The existing application remains responsible for authentication, group creation/join requests, navigation and persistence.

## Migration sequence

1. Foundation (this change): add React, Vite, the isolated onboarding component, styles, build validation and migration boundaries.
2. Onboarding integration: add a dedicated React mount point and a thin adapter to existing API/session/navigation functions. Verify create, join-code prefill, first-event template routing and no-event states.
3. Reusable UI: extract buttons, fields, dialogs, cards, tabs, empty states and responsive navigation without changing data contracts.
4. Feature migration: migrate guests/tasks, budget/payments, chat/media and group settings one module at a time.
5. Legacy retirement: remove vanilla rendering only after each migrated screen has equivalent behavior, authorization coverage and regression tests.

## Non-negotiable safeguards

- One rendering owner per screen; do not let React and legacy scripts mutate the same DOM subtree.
- Keep existing authentication/session handling, API contracts, server-side permissions, invitation validation, Neon schema and Google Drive integration unchanged unless separately reviewed.
- Keep existing Vercel static/API routing intact during the foundation and onboarding integration.
- No database migration is part of the React work.
- Do not deploy the React bundle until the migrated route has build, regression, responsive and authenticated acceptance coverage.

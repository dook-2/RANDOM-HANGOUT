# Changelog

All notable changes to Random Hangout are documented here.

## [Unreleased] — Stage 4

### Added
- A first-run welcome state for signed-in accounts without groups or events, with create and invitation-code entry points.
- A host onboarding checklist with group-scoped browser dismissal and shortcuts to invitations, event items and chat.
- Contextual empty states with direct next-step actions across dashboard, planning, media, chat and finance sections.
- Stable UUID member identities that persist across leaving and rejoining a group.
- Dedicated database tables for events, chat messages and payments.
- A dedicated chat media API for upload, download, completion and legacy media migration.
- Atomic persistence that keeps normalized records and the legacy group JSON mirror synchronized.

### Improved
- First-event creation presents built-in and saved event templates before event details.
- Welcome, checklist and empty-state layouts adapt to mobile screens and retain existing workspace styling.
- Chat polling avoids loading all normalized records when no new messages are available.
- Historical member attribution uses verified account identifiers; unresolved historical names remain display-name snapshots.
- Database migration is additive and rerunnable, preserving legacy data for rollback.
- Existing Google Drive Chat Media storage and attachment validation are retained.

### Compatibility and migration
- Existing groups, events, chat messages and payments are backfilled into normalized tables.
- Legacy hangout records and Google Drive files are not deleted or moved.
- Production migration must complete successfully before deploying this release.

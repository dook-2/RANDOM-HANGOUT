# Changelog

All notable changes to Random Hangout are documented here.

## [Unreleased] — Stage 4

### Added
- Stable UUID member identities that persist across leaving and rejoining a group.
- Dedicated database tables for events, chat messages and payments.
- A dedicated chat media API for upload, download, completion and legacy media migration.
- Atomic persistence that keeps normalized records and the legacy group JSON mirror synchronized.

### Improved
- Chat polling avoids loading all normalized records when no new messages are available.
- Historical member attribution uses verified account identifiers; unresolved historical names remain display-name snapshots.
- Database migration is additive and rerunnable, preserving legacy data for rollback.
- Existing Google Drive Chat Media storage and attachment validation are retained.

### Compatibility and migration
- Existing groups, events, chat messages and payments are backfilled into normalized tables.
- Legacy hangout records and Google Drive files are not deleted or moved.
- Production migration must complete successfully before deploying this release.

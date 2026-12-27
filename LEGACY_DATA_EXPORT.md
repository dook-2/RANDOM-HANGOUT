# Legacy data export

The retired legacy app stored its group document and uploaded images separately from the current v2 tables. Export these records before retiring the legacy endpoint if you may need the old data.

In the Neon Console, open the database configured by the old deployment and use **SQL Editor**.

1. Export the legacy group and event history:

```sql
SELECT jsonb_pretty(data) AS legacy_group_export
FROM hangout
WHERE id = 1;
```

2. Export legacy image and receipt payloads:

```sql
SELECT id, data
FROM hangout_img;
```

Download each result as CSV and store it securely. The `hangout.data` JSON contains legacy members, events, RSVPs, contributions and other group records. The `hangout_img.data` values contain image data (typically data URLs).

The old authentication-attempt table `hangout_fail` is operational rate-limit data, not group content, and is not needed for a user-data export.

The current v2 app uses `hg2_groups`, `hg2_members`, `hg2_img` and related tables. This export is a backup only; Stage 1 does not import legacy records into v2 or delete any database tables.

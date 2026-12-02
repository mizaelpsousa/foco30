# Aurora — Supabase setup

Project: foco30-aurora (nhccttqingrlqmwxpuxb).
Cloud synchronization is disabled until authentication, ownership isolation and tests are complete.

## Provisioning
1. Open SQL Editor in the project dashboard.
2. Review and execute supabase/migrations/202612020001_foundation.sql once on the empty project.
3. Verify aurora_records exists, RLS is enabled, and anon has no access.
4. Configure Authentication: enable email, require confirmation, disable public signups after provisioning the owner. Create the owner via the dashboard or an approved invitation.
5. Configure Site URL and exact redirect URL for the eventual approved deployment. Do not enable wildcard redirects.
6. Never expose service-role keys, database passwords or private credentials in GitHub Pages.

## Required sync design
- Keep anonymous local records separate from authenticated account partitions.
- Explicit consent before importing existing local records to a selected account.
- Exclude legacy_archive from synchronization; retain original backup locally.
- Use authenticated user JWT and RLS; never trust a client-supplied owner as authorization.
- Use durable outbox and server revision checks; preserve both versions on conflicts.
- Paginate downloads, propagate soft deletions and retry transient failures.
- Do not cache authentication responses or private API responses in service workers.
- Sign-out must stop synchronization and prevent the next account from seeing the previous account's local data.

## Acceptance gates
- Anonymous read/write denied.
- Two test accounts cannot read, insert or modify each other's records.
- Offline edits survive restart; conflicts do not silently overwrite records.
- Logout and account switching isolate data.
- Backup/export and restoration tested.
- No production deployment before approval.

The migration has not been executed by this commit. No live credentials or authentication have been tested.

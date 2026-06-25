# Issues Watch

## Issue: Dependencies not installed

### Reported By
Don

### Date
2026-06-22 11:01

### Area
Other

### Description
The project has been scaffolded, but npm dependencies still need to be installed before TypeScript, tests, or Next.js can run.

### Risk
Medium

### Recommended Action
Run `npm install`, `npm run db:generate`, `npm run typecheck`, and `npm test`.

### Status
Resolved

## Issue: Database migration not generated

### Reported By
Don

### Date
2026-06-22 11:01

### Area
Database

### Description
`prisma/schema.prisma` existed without a checked-in migration artifact.

### Risk
Medium

### Recommended Action
Use the checked-in initial migration and run it against PostgreSQL after setting `DATABASE_URL`.

### Status
Resolved

## Issue: Database-backed tests pending

### Reported By
Don

### Date
2026-06-22 11:45

### Area
Database

### Description
Unit tests, typecheck, audit, and production build pass, but authentication, admin actions, QR persistence, and analytics have not been verified against a real PostgreSQL database.

### Risk
Medium

### Recommended Action
Configure `DATABASE_URL`, run migrations and seed data, then add integration and end-to-end tests for the required flows.

### Status
Resolved

## Issue: Production database not configured locally

### Reported By
Don

### Date
2026-06-22 11:53

### Area
Database

### Description
The local dev server starts, but login and database-backed routes cannot complete until `DATABASE_URL` is set and migrations are applied.

### Risk
Medium

### Recommended Action
Set `DATABASE_URL`, run `npm run db:migrate`, and seed demo data with `npm run db:seed`.

### Status
Resolved

## Issue: API route integration tests pending

### Reported By
Don

### Date
2026-06-22 12:00

### Area
Security

### Description
API auth helpers now return JSON `401/403` responses and have unit coverage, but full route-handler integration tests with live sessions and database state are still pending.

### Risk
Medium

### Recommended Action
After `DATABASE_URL` is configured, add integration tests for protected API routes, registration, login, profile edits, QR generation, and admin actions.

### Status
Resolved

## Issue: Self-registration needs policy review

### Reported By
Don

### Date
2026-06-22 12:04

### Area
Auth

### Description
Self-registration is implemented and forces users to `USER` and `ACTIVE`, but a real company deployment may require invite-only signup, email verification, or admin approval.

### Risk
Medium

### Recommended Action
Confirm whether public registration is allowed for this company app. If not, gate `/register` behind invite tokens or disable it in production.

### Status
Open

## Issue: Admin QR display gap

### Reported By
Don

### Date
2026-06-22 12:07

### Area
QR

### Description
Admin user detail pages did not show a QR display/download panel for the selected user.

### Risk
Low

### Recommended Action
Add QR display and generation controls to the admin user detail page.

### Status
Resolved

## Issue: Removed user reactivation path

### Reported By
Don

### Date
2026-06-22 12:07

### Area
Admin

### Description
Removed users could be restored through direct unblock or profile status update calls.

### Risk
Medium

### Recommended Action
Reject removed-user reactivation unless a deliberate restore workflow is added later.

### Status
Resolved

## Issue: Raw database configuration error in registration

### Reported By
Don

### Date
2026-06-22 12:11

### Area
Database

### Description
Posting to `/api/register` without `DATABASE_URL` configured returned a raw Prisma initialization failure in development.

### Risk
Medium

### Recommended Action
Return a safe service-unavailable JSON response when the database is missing or unreachable.

### Status
Resolved

## Issue: Profile status removal timestamp gap

### Reported By
Don

### Date
2026-06-22 12:20

### Area
Admin

### Description
Admin profile edits could mark users as removed without setting `removedAt`, while the dedicated remove action did set it.

### Risk
Medium

### Recommended Action
Normalize profile status update data so removed users always receive `removedAt` and allowed non-removed transitions clear it.

### Status
Resolved

## Issue: Existing QR SVG download unavailable

### Reported By
Don

### Date
2026-06-22 12:26

### Area
QR

### Description
When a saved QR PNG already existed, the SVG download button stayed disabled until the QR code was regenerated.

### Risk
Low

### Recommended Action
Allow download buttons to lazily generate missing QR assets.

### Status
Resolved

## Issue: Incomplete DB-unavailable coverage in mutation routes

### Reported By
Don

### Date
2026-06-22 12:26

### Area
Database

### Description
Some user status and QR mutation routes could still expose raw database initialization failures if the database was missing or unreachable.

### Risk
Medium

### Recommended Action
Wrap database work in a shared safe DB-unavailable response helper.

### Status
Resolved

## Issue: Public card API behavior lagged page route

### Reported By
Don

### Date
2026-06-22 12:32

### Area
QR

### Description
The public page route handled slug redirects and card availability, but the public card API did not share the same state mapping.

### Risk
Low

### Recommended Action
Share public card state mapping and add slug redirect support to the public card API.

### Status
Resolved

## Issue: Read API routes lacked safe DB-unavailable wrapper

### Reported By
Don

### Date
2026-06-22 12:32

### Area
Database

### Description
Admin analytics, user list, public card lookup, and card view tracking routes could still surface raw DB initialization failures when the database was missing or unreachable.

### Risk
Medium

### Recommended Action
Wrap database work in the shared safe DB-unavailable response helper.

### Status
Resolved

## Issue: Public view tracking lacks rate limiting

### Reported By
Don

### Date
2026-06-22 11:01

### Area
Analytics

### Description
Public card views were recorded with hashed IP, referrer, and user agent, but repeated refreshes could inflate counts.

### Risk
Medium

### Recommended Action
Keep monitoring production analytics behavior and tune `CARD_VIEW_DEDUP_WINDOW_SECONDS` if needed.

### Status
Resolved

## Issue: Live database verification pending

### Reported By
Don

### Date
2026-06-23 12:30

### Area
Database

### Description
The repository now includes local PostgreSQL Compose setup and `npm run verify:db`, but the live database service was not started because the Docker Compose start approval was aborted. The live workflow has not yet proven migrations, seed data, QR asset generation, and card view counting against PostgreSQL.

### Risk
Medium

### Recommended Action
Start the local PostgreSQL service, then run `npm run db:migrate`, `npm run db:seed`, and `npm run verify:db`.

### Status
Resolved

## Issue: Public card API exposed sensitive user fields

### Reported By
Don

### Date
2026-06-23 13:19

### Area
Security

### Description
Runtime smoke testing showed the public card API returned the raw Prisma user record, including `passwordHash`, internal role/status data, timestamps, internal user ID, and the QR data URL.

### Risk
High

### Recommended Action
Return only an explicit allow-list of public card fields from `GET /api/card/[slug]` and cover the sanitizer with unit tests.

### Status
Resolved

## Issue: Full user records could reach client component payloads

### Reported By
Don

### Date
2026-06-23 13:48

### Area
Security

### Description
Dashboard and admin detail pages were passing full Prisma user records into client components. Even when the UI did not render sensitive fields, the client component boundary could serialize extra fields such as `passwordHash`.

### Risk
High

### Recommended Action
Use shared Prisma `select` allow-lists for user payloads that can cross API or client component boundaries.

### Status
Resolved

## Issue: Removed users could regenerate QR codes through direct API calls

### Reported By
Don

### Date
2026-06-23 13:48

### Area
QR

### Description
The UI disabled QR actions for removed users, but the QR route did not independently reject removed target users.

### Risk
Medium

### Recommended Action
Enforce removed-user rejection in `POST /api/users/[id]/qr` server-side.

### Status
Resolved

## Issue: Nullable optional profile fields blocked profile saves

### Reported By
Don

### Date
2026-06-23 14:01

### Area
User

### Description
Existing database profiles can contain `null` for optional fields such as image URLs, logo URLs, phone, company name, or website. The profile form could submit those values back to the server, where validation rejected them instead of treating them as omitted.

### Risk
Medium

### Recommended Action
Normalize nullable optional values in server validation and cover profile editing with route-level tests.

### Status
Resolved

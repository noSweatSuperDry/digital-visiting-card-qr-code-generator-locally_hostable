# Project Log

## 2026-06-22 11:01

### Source
System

### Summary
Initialized project from the QR ID system agent instructions.

### Details
- Confirmed the workspace only contained `.codex/qr-id-system-agent-instructions.md`.
- Adopted Next.js, TypeScript, Tailwind CSS, NextAuth Credentials auth, Prisma, PostgreSQL, and `qrcode`.
- Added `.env.example` with database, auth, public URL, and storage-related placeholders.

### Status
Resolved

## 2026-06-22 11:01

### Source
Angelo

### Summary
Implemented the first application baseline.

### Details
- Added app routes for login, user dashboard, profile editing, QR code generation, admin dashboard, admin users, admin user detail, and public cards.
- Added API route handlers for auth, users, block/unblock, soft removal, QR generation, uploads, public card lookup, and card view tracking.
- Added Prisma models for `User`, `SocialLink`, `CardView`, and `SlugRedirect`.
- Added server-side permission helpers and middleware checks for active users and admin-only routes.
- Added image upload validation and local development upload storage under `public/uploads`.
- Added QR generation helpers for PNG data URL and SVG output.

### Status
In Progress

## 2026-06-22 11:01

### Source
Ralph

### Summary
Added initial unit test coverage plan and test files.

### Details
- Added validation tests for slug, email, phone, and social URL handling.
- Added QR URL generation tests.
- Full integration and end-to-end tests remain pending until dependencies and a PostgreSQL test database are configured.

### Status
Open

## 2026-06-22 11:45

### Source
Ralph

### Summary
Completed first verification pass.

### Details
- `npm run db:generate` passed.
- `npm run typecheck` passed.
- `npm test` passed with 5 unit tests.
- `npm audit` passed with 0 vulnerabilities after dependency overrides and Vitest update.
- `npm run build` passed with Next.js production output.

### Status
Verified

## 2026-06-22 11:45

### Source
Don

### Summary
Reviewed dependency and build risks.

### Details
- Resolved production advisories by overriding `next-auth` transitive `uuid` to `11.1.1` and PostCSS to the direct patched dependency.
- Resolved dev advisories by updating Vitest to `4.1.9`.
- Removed Prisma enum imports from middleware to avoid Edge runtime warnings.
- Moved Prisma seed configuration from deprecated `package.json#prisma` to `prisma.config.ts`.

### Status
Verified

## 2026-06-22 11:47

### Source
System

### Summary
Started local development server successfully.

### Details
- Added `.env.local` with `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, and `PUBLIC_APP_URL` for local development.
- Left `DATABASE_URL` for the project owner to configure against PostgreSQL.
- Started Next.js dev server at `http://localhost:3000`.
- Smoke-tested `/login` and received HTTP 200.

### Status
Verified

## 2026-06-22 11:51

### Source
Angelo

### Summary
Added database migration, analytics deduplication, and admin last-view visibility.

### Details
- Added `prisma/migrations/20260622090000_init/migration.sql` for the initial PostgreSQL schema.
- Updated `lib/analytics.ts` to skip duplicate card views from the same card, IP hash, and user agent inside a configurable window.
- Added `CARD_VIEW_DEDUP_WINDOW_SECONDS` to `.env.example`.
- Updated `app/api/card/[slug]/view/route.ts` to return whether a view was recorded.
- Updated `app/admin/users/page.tsx` and `components/admin/user-table.tsx` to show the latest card view timestamp per user.

### Status
Resolved

## 2026-06-22 11:51

### Source
Ralph

### Summary
Expanded unit coverage for analytics and admin table behavior.

### Details
- Added `tests/unit/analytics.test.ts`.
- Added `tests/unit/admin-user-table.test.ts`.
- `npm test` passed with 12 tests across 4 files.

### Status
Verified

## 2026-06-22 11:51

### Source
Don

### Summary
Reviewed updated analytics and database risks.

### Details
- Public card view refresh inflation risk is reduced by deduplicating repeated opens in a short window.
- Initial migration is now present, but applying it still requires a configured PostgreSQL `DATABASE_URL`.
- Full database-backed integration and end-to-end tests remain pending.

### Status
In Progress

## 2026-06-22 11:53

### Source
Angelo

### Summary
Added admin analytics API and same-origin mutation protection.

### Details
- Added `app/api/admin/analytics/route.ts` with user totals, per-user card view counts, and recent card views.
- Added `lib/security.ts` with a same-origin mutation guard.
- Applied the guard to user, upload, QR, block/unblock, remove, and card-view mutation route handlers.
- Added `tests/unit/security.test.ts`.

### Status
Resolved

## 2026-06-22 11:53

### Source
Ralph

### Summary
Verified security helper coverage.

### Details
- `npm run typecheck` passed.
- `npm test` passed with 15 tests across 5 files.
- Security tests cover missing origin, same-origin, and cross-origin mutation requests.

### Status
Verified

## 2026-06-22 11:54

### Source
Ralph

### Summary
Completed verification pass after admin analytics and security updates.

### Details
- `npm run db:generate` passed.
- `npm run typecheck` passed.
- `npm test` passed with 15 tests across 5 files.
- `npm audit` passed with 0 vulnerabilities.
- `npm run build` passed and included `/api/admin/analytics` in the production route output.

### Status
Verified

## 2026-06-22 11:55

### Source
Ralph

### Summary
Smoke-tested refreshed local dev server.

### Details
- Restarted the Next.js dev server at `http://localhost:3000` after the production build.
- `curl -I http://localhost:3000/login` returned HTTP 200.
- Database-backed login still requires `DATABASE_URL`.

### Status
Verified

## 2026-06-22 12:00

### Source
Angelo

### Summary
Added self-service registration and JSON API authorization responses.

### Details
- Added `/register` page and `POST /api/register`.
- Public registration forces new accounts to `USER` and `ACTIVE`.
- Linked `/login` and `/register`.
- Added JSON API auth helpers in `lib/permissions.ts`.
- Updated protected API routes to return JSON `401/403` instead of page redirects.
- Tightened profile validation so position/title is required.

### Status
Resolved

## 2026-06-22 12:00

### Source
Ralph

### Summary
Expanded registration and API permission tests.

### Details
- Added `tests/unit/api-permissions.test.ts`.
- Added `tests/unit/register-route.test.ts`.
- Expanded `tests/unit/validation.test.ts`.
- `npm test` passed with 25 tests across 7 files.

### Status
Verified

## 2026-06-22 12:04

### Source
Ralph

### Summary
Completed verification after registration and API auth changes.

### Details
- `npm run db:generate` passed.
- `npm run typecheck` passed.
- `npm test` passed with 25 tests across 7 files.
- `npm audit` passed with 0 vulnerabilities.
- `npm run build` passed and included `/register` and `/api/register`.
- Refreshed the local dev server at `http://localhost:3000`.
- `curl -I http://localhost:3000/login` returned HTTP 200.
- `curl -I http://localhost:3000/register` returned HTTP 200.

### Status
Verified

## 2026-06-22 12:07

### Source
Angelo

### Summary
Improved admin QR management and removed-account status safety.

### Details
- Added a compact QR management panel to `app/admin/users/[id]/page.tsx`.
- Updated `components/qr/qr-panel.tsx` with a compact layout mode.
- Added `lib/user-status.ts` for explicit block/unblock/profile status transition rules.
- Updated block/unblock/remove/profile API routes to return 404/409 for invalid user/status transitions.
- Prevented removed users from being reactivated through unblock or profile status editing.

### Status
Resolved

## 2026-06-22 12:07

### Source
Ralph

### Summary
Added status transition tests.

### Details
- Added `tests/unit/user-status.test.ts`.
- `npm run typecheck` passed.
- `npm test` passed with 31 tests across 8 files.

### Status
Verified

## 2026-06-22 12:09

### Source
Ralph

### Summary
Completed verification after admin QR and status safety changes.

### Details
- `npm run db:generate` passed.
- `npm run typecheck` passed.
- `npm test` passed with 31 tests across 8 files.
- `npm audit` passed with 0 vulnerabilities.
- `npm run build` passed.
- Restarted the local dev server at `http://localhost:3000`.
- `curl -I http://localhost:3000/login` returned HTTP 200.
- `curl -I http://localhost:3000/register` returned HTTP 200.

### Status
Verified

## 2026-06-22 12:11

### Source
Angelo

### Summary
Added safe database-unavailable responses.

### Details
- Added `lib/db-errors.ts`.
- Updated credentials auth and API auth helpers to detect missing/unavailable database configuration.
- Updated registration and user mutation routes to return safe JSON `503` responses for database-unavailable errors.
- Added tests for DB error classification and safe registration/API responses.

### Status
Resolved

## 2026-06-22 12:11

### Source
Ralph

### Summary
Verified database-unavailable error handling.

### Details
- `npm run typecheck` passed.
- `npm test` passed with 36 tests across 9 files.

### Status
Verified

## 2026-06-22 12:17

### Source
Ralph

### Summary
Completed final verification and smoke checks for the current pass.

### Details
- `npm run db:generate` passed.
- `npm run typecheck` passed.
- `npm test` passed with 36 tests across 9 files.
- `npm audit` passed with 0 vulnerabilities.
- `npm run build` passed.
- Restarted the local dev server at `http://localhost:3000`.
- `/login` returned HTTP 200.
- `/register` returned HTTP 200.
- `POST /api/register` without `DATABASE_URL` returned safe JSON HTTP 503.

### Status
Verified

## 2026-06-22 12:20

### Source
Angelo

### Summary
Normalized soft-remove timestamps and improved auth setup messaging.

### Details
- Updated `lib/user-status.ts` so admin profile status edits set `removedAt` when marking a user removed.
- Updated profile status edits to clear `removedAt` only for allowed non-removed status transitions.
- Improved `/register` and `/login` client messages when the database is unavailable.
- Expanded `tests/unit/user-status.test.ts`.

### Status
Resolved

## 2026-06-22 12:20

### Source
Ralph

### Summary
Verified status timestamp and auth messaging changes.

### Details
- `npm run typecheck` passed.
- `npm test` passed with 39 tests across 9 files.

### Status
Verified

## 2026-06-22 12:22

### Source
Ralph

### Summary
Completed full verification after soft-remove timestamp updates.

### Details
- `npm run db:generate` passed.
- `npm run typecheck` passed.
- `npm test` passed with 39 tests across 9 files.
- `npm audit` passed with 0 vulnerabilities.
- `npm run build` passed.
- Restarted the local dev server at `http://localhost:3000`.
- `/login` returned HTTP 200.
- `/register` returned HTTP 200.
- `POST /api/register` without `DATABASE_URL` returned safe JSON HTTP 503.

### Status
Verified

## 2026-06-22 12:26

### Source
Angelo

### Summary
Improved QR download behavior and broadened safe database error handling.

### Details
- Added `components/qr/qr-panel-utils.ts`.
- Updated `components/qr/qr-panel.tsx` so PNG/SVG download buttons can lazily generate missing QR assets.
- Added `withDatabaseUnavailableResponse` in `lib/db-errors.ts`.
- Applied safe DB-unavailable handling to user lookup, remove, block, unblock, and QR generation routes.
- Added tests for QR panel utility behavior and DB error wrapping.

### Status
Resolved

## 2026-06-22 12:26

### Source
Ralph

### Summary
Verified QR utility and DB error wrapper tests.

### Details
- `npm run typecheck` passed.
- `npm test` passed with 45 tests across 10 files.

### Status
Verified

## 2026-06-22 12:28

### Source
Ralph

### Summary
Completed full verification after QR and DB error handling updates.

### Details
- `npm run db:generate` passed.
- `npm run typecheck` passed.
- `npm test` passed with 45 tests across 10 files.
- `npm audit` passed with 0 vulnerabilities.
- `npm run build` passed.
- Restarted the local dev server at `http://localhost:3000`.
- `/login` returned HTTP 200.
- `/register` returned HTTP 200.
- `POST /api/register` without `DATABASE_URL` returned safe JSON HTTP 503.

### Status
Verified

## 2026-06-22 12:32

### Source
Angelo

### Summary
Hardened public/read API routes and aligned public card API behavior.

### Details
- Added `lib/public-card.ts` for shared public card state mapping.
- Wrapped admin analytics, users list, public card lookup, and card view tracking routes with safe DB-unavailable handling.
- Updated `GET /api/card/[slug]` to return a redirect response for old slugs from `SlugRedirect`.
- Added `tests/unit/public-card.test.ts`.

### Status
Resolved

## 2026-06-22 12:32

### Source
Ralph

### Summary
Verified public card state tests.

### Details
- `npm run typecheck` passed.
- `npm test` passed with 49 tests across 11 files.

### Status
Verified

## 2026-06-22 12:34

### Source
Ralph

### Summary
Completed full verification after public/read API hardening.

### Details
- `npm run db:generate` passed.
- `npm run typecheck` passed.
- `npm test` passed with 49 tests across 11 files.
- `npm audit` passed with 0 vulnerabilities.
- `npm run build` passed.
- Restarted the local dev server at `http://localhost:3000`.
- `/login` returned HTTP 200.
- `/register` returned HTTP 200.
- `POST /api/register` without `DATABASE_URL` returned safe JSON HTTP 503.
- `GET /api/card/smoke-test` without `DATABASE_URL` returned safe JSON HTTP 503.

### Status
Verified

## 2026-06-22 12:07

### Source
Don

### Summary
Reviewed removed-account reactivation risk.

### Details
- Direct API unblock and profile status edits can no longer restore removed users.
- Admin QR management is now visible from each admin user detail page.
- Live database-backed route tests remain pending.

### Status
Verified

## 2026-06-22 11:01

### Source
Don

### Summary
Recorded first implementation risks.

### Details
- Database migrations have not been generated yet.
- Dependency installation and TypeScript validation still need to be run locally.
- Public card view tracking currently records hashed IP only and should be rate-limited before production.

### Status
Open

## 2026-06-23 12:30

### Source
Angelo

### Summary
Added local PostgreSQL startup and database verification support.

### Details
- Added `docker-compose.yml` with a local PostgreSQL 16 service for development.
- Updated `.env.local` with a local `DATABASE_URL` and card view dedupe window.
- Added `scripts/verify-db.ts` and `npm run verify:db` to validate Prisma connectivity, seeded users, QR generation, and card view counting against a live database.
- Added README setup steps for `npm run db:up`, migrations, seeding, and database verification.
- Attempted to start the Docker Compose database, but the approval/start action was aborted before live DB verification could run.

### Status
Resolved

## 2026-06-23 12:30

### Source
Ralph

### Summary
Verified current static, unit, audit, and build checks after local DB tooling was added.

### Details
- `npm run db:generate` passed.
- `npm run typecheck` passed.
- `npm test` passed with 49 tests across 11 files.
- `npm audit` reported 0 vulnerabilities.
- `npm run build` passed.
- `npm run verify:db` remains pending until PostgreSQL is running locally.

### Status
Verified

## 2026-06-23 12:30

### Source
Don

### Summary
Recorded remaining live database verification gap.

### Details
- Local Docker and Colima are available, and the repository now has a Compose service for PostgreSQL.
- The live database workflow still needs to be exercised with `npm run db:migrate`, `npm run db:seed`, and `npm run verify:db` after the database service is started.
- This is the main remaining end-to-end verification gap for the QR ID system.

### Status
Open

## 2026-06-23 12:38

### Source
Angelo

### Summary
Completed live PostgreSQL verification setup.

### Details
- Updated `prisma.config.ts` to load `.env.local` before `.env`, allowing Prisma CLI commands to use the local `DATABASE_URL`.
- Started the local PostgreSQL service with `docker-compose up -d db`.
- Applied `prisma/migrations/20260622090000_init/migration.sql` with `npm run db:migrate`.
- Seeded demo admin and user accounts with `npm run db:seed`.
- Ran `npm run verify:db`; it verified seeded users, generated a QR PNG data URL, and incremented card views from 0 to 1.

### Status
Resolved

## 2026-06-23 12:38

### Source
Ralph

### Summary
Verified live DB workflow and final static checks.

### Details
- `npm run db:migrate` passed against local PostgreSQL.
- `npm run db:seed` passed.
- `npm run verify:db` passed with `ok: true`.
- `npm run typecheck` passed.
- `npm test` passed with 49 tests across 11 files.
- `npm audit` reported 0 vulnerabilities.
- `npm run build` passed.

### Status
Verified

## 2026-06-23 12:38

### Source
Don

### Summary
Resolved live database verification gap.

### Details
- The previous pending live database issue is now resolved for the local development workflow.
- Prisma migration, seed, QR generation, and analytics view counting were verified against PostgreSQL.
- Remaining production work is deployment-specific environment configuration and hosted database migration.

### Status
Resolved

## 2026-06-23 13:19

### Source
Don

### Summary
Found public card API sensitive field exposure.

### Details
- Runtime smoke testing showed `GET /api/card/amina-green` returned the raw user record, including `passwordHash`, internal status fields, and the QR data URL.
- This affected the public card API only; the rendered public card page did not display those fields.
- Reported to Angelo for immediate fix.

### Status
Resolved

## 2026-06-23 13:19

### Source
Angelo

### Summary
Sanitized public card API responses.

### Details
- Added public card response types and `toPublicCardUser` in `lib/public-card.ts`.
- Updated `app/api/card/[slug]/route.ts` to select and return only public-safe fields.
- Added unit coverage in `tests/unit/public-card.test.ts` to ensure sensitive fields are excluded from public card API payloads.

### Status
Resolved

## 2026-06-23 13:19

### Source
Ralph

### Summary
Verified public API sanitization and final runtime smoke checks.

### Details
- `npm run typecheck` passed.
- `npm test` passed with 50 tests across 11 files.
- `npm audit` reported 0 vulnerabilities.
- `npm run build` passed.
- Restarted the dev server at `http://localhost:3000`.
- `/login`, `/register`, `/card/amina-green`, and `/api/card/amina-green` returned HTTP 200.
- Confirmed the public card API response did not include `passwordHash`, `role`, `status`, `qrCodeUrl`, timestamps, or internal user ID.

### Status
Verified

## 2026-06-23 13:48

### Source
Don

### Summary
Found client payload risk from full Prisma user records.

### Details
- Dashboard and admin detail pages were passing full Prisma user records into client components.
- This could serialize sensitive fields such as `passwordHash` into browser payloads even if the UI did not render them.
- Reported to Angelo for allow-listed user selects.

### Status
Resolved

## 2026-06-23 13:48

### Source
Angelo

### Summary
Added safe user selects and runtime verification.

### Details
- Added `lib/user-selects.ts` with explicit safe Prisma selects for profile, admin list, and public social data.
- Updated dashboard, admin detail/list, user APIs, block/unblock/remove responses, and public card page queries to avoid broad user payloads.
- Added removed-user QR generation guard in `lib/user-status.ts` and `app/api/users/[id]/qr/route.ts`.
- Added QR slug-change warning text to profile and QR panels.
- Added `scripts/verify-runtime.sh` and `npm run verify:runtime` for HTTP runtime verification.
- Updated README with runtime verification steps.

### Status
Resolved

## 2026-06-23 13:48

### Source
Ralph

### Summary
Completed final verification pass.

### Details
- `npm run typecheck` passed.
- `npm test` passed with 53 tests across 12 files.
- `npm audit` reported 0 vulnerabilities.
- `npm run build` passed.
- `npm run verify:runtime` passed against `http://localhost:3001`, covering auth, admin/user permissions, registration, admin create/block/unblock/remove, upload validation, QR generation, public card, public API sanitization, and analytics increment.
- `npm run verify:db` passed, verifying seeded users, QR PNG generation, and card view count increment from 4 to 5.

### Status
Verified

## 2026-06-23 14:01

### Source
Don

### Summary
Found nullable optional-field validation issue in profile editing.

### Details
- Route-level profile edit testing showed that existing database `null` values for optional image/logo/contact fields could be submitted by the profile form and rejected by server validation.
- This could block users from saving otherwise valid profile edits.
- Reported to Angelo for validation hardening.

### Status
Resolved

## 2026-06-23 14:01

### Source
Angelo

### Summary
Fixed profile edit validation and expanded profile edit coverage.

### Details
- Updated `lib/validation.ts` so optional string, URL, and phone fields treat `null` like omitted values.
- Added nullable optional-field coverage in `tests/unit/validation.test.ts`.
- Added `tests/unit/user-route.test.ts` to verify an active user can update their own card profile through `PATCH /api/users/[id]`.
- Added slug-change redirect coverage in `tests/unit/user-route.test.ts`.
- Expanded `scripts/verify-runtime.sh` so future runtime verifier runs also cover profile editing.

### Status
Resolved

## 2026-06-23 14:01

### Source
Ralph

### Summary
Verified final validation/profile edit fix.

### Details
- `npm run typecheck` passed.
- `npm test` passed with 56 tests across 13 files.
- `npm audit` reported 0 vulnerabilities.
- `npm run build` passed.
- A final `npm run verify:db` rerun after the validation fix was not allowed, but the previous live DB verifier passed and no schema or database-path code changed after it.

### Status
Verified

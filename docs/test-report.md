# Test Report

## Test Report: 2026-06-22 11:45

### Area Tested
Initial static/unit/build coverage.

### Test Cases
- Case 1:
  - Input: `amina-green` slug.
  - Expected: Validation accepts the slug.
  - Actual: Accepted by `tests/unit/validation.test.ts`.
  - Result: Pass
- Case 2:
  - Input: Slug with spaces.
  - Expected: Validation rejects the slug.
  - Actual: Rejected by `tests/unit/validation.test.ts`.
  - Result: Pass
- Case 3:
  - Input: Public app URL and card slug.
  - Expected: QR target URL resolves to `/card/[slug]`.
  - Actual: Resolved by `tests/unit/qr.test.ts`.
  - Result: Pass
- Case 4:
  - Input: Project TypeScript sources.
  - Expected: No type errors.
  - Actual: `npm run typecheck` passed.
  - Result: Pass
- Case 5:
  - Input: Production build.
  - Expected: Next.js build completes.
  - Actual: `npm run build` passed.
  - Result: Pass
- Case 6:
  - Input: Dependency audit.
  - Expected: No known vulnerabilities.
  - Actual: `npm audit` reported 0 vulnerabilities.
  - Result: Pass

### Bugs Found
- No confirmed code bugs in the initial verification pass.
- Full database-backed integration and end-to-end tests remain pending until `DATABASE_URL` points to a PostgreSQL database.

### Final Status
Pass

## Test Report: 2026-06-22 11:51

### Area Tested
Analytics deduplication and admin usage display.

### Test Cases
- Case 1:
  - Input: Public card request headers containing `x-forwarded-for`, `user-agent`, and `referer`.
  - Expected: Metadata stores hashed IP, user agent, and referrer without raw IP.
  - Actual: `tests/unit/analytics.test.ts` passed.
  - Result: Pass
- Case 2:
  - Input: Duplicate view from same user/card identity inside dedupe window.
  - Expected: No new `CardView` row is created.
  - Actual: Mocked Prisma `create` was not called.
  - Result: Pass
- Case 3:
  - Input: No matching duplicate view.
  - Expected: A new `CardView` row is created.
  - Actual: Mocked Prisma `create` was called with expected metadata.
  - Result: Pass
- Case 4:
  - Input: Admin user table data with no card views.
  - Expected: Last view column displays `-`.
  - Actual: `tests/unit/admin-user-table.test.ts` passed.
  - Result: Pass
- Case 5:
  - Input: Admin user table data with a latest card view timestamp.
  - Expected: Last view column uses the timestamp formatter.
  - Actual: `tests/unit/admin-user-table.test.ts` passed.
  - Result: Pass

### Bugs Found
- No confirmed bugs in the covered unit scope.
- Full database-backed integration and end-to-end tests remain pending until `DATABASE_URL` points to a PostgreSQL database.

### Final Status
Pass

## Test Report: 2026-06-22 11:53

### Area Tested
Security-sensitive mutation guard.

### Test Cases
- Case 1:
  - Input: Mutation request without `Origin`.
  - Expected: Request is allowed for non-browser/server-to-server contexts.
  - Actual: `rejectCrossOriginMutation` returned `null`.
  - Result: Pass
- Case 2:
  - Input: Mutation request with matching `Origin`.
  - Expected: Request is allowed.
  - Actual: `rejectCrossOriginMutation` returned `null`.
  - Result: Pass
- Case 3:
  - Input: Mutation request with a different `Origin`.
  - Expected: Request is rejected with 403.
  - Actual: `rejectCrossOriginMutation` returned a 403 response.
  - Result: Pass
- Case 4:
  - Input: Project TypeScript sources after admin analytics API addition.
  - Expected: No type errors.
  - Actual: `npm run typecheck` passed.
  - Result: Pass

### Bugs Found
- No confirmed bugs in the covered unit scope.
- Database-backed route authorization tests remain pending until a PostgreSQL test database is configured.

### Final Status
Pass

## Test Report: 2026-06-22 11:54

### Area Tested
Full verification after current implementation pass.

### Test Cases
- Case 1:
  - Input: Prisma schema and config.
  - Expected: Prisma Client generation succeeds.
  - Actual: `npm run db:generate` passed.
  - Result: Pass
- Case 2:
  - Input: TypeScript project.
  - Expected: No type errors.
  - Actual: `npm run typecheck` passed.
  - Result: Pass
- Case 3:
  - Input: Unit test suite.
  - Expected: All tests pass.
  - Actual: `npm test` passed with 15 tests across 5 files.
  - Result: Pass
- Case 4:
  - Input: Dependency tree.
  - Expected: No known vulnerabilities.
  - Actual: `npm audit` reported 0 vulnerabilities.
  - Result: Pass
- Case 5:
  - Input: Next.js production build.
  - Expected: Build completes and includes required app/API routes.
  - Actual: `npm run build` passed.
  - Result: Pass

### Bugs Found
- No confirmed bugs in the covered static/unit/build scope.
- Live auth/admin/profile/QR flows still need database-backed integration or end-to-end verification after PostgreSQL is configured.

### Final Status
Pass

## Test Report: 2026-06-22 12:00

### Area Tested
Registration, required profile fields, and API authorization responses.

### Test Cases
- Case 1:
  - Input: No authenticated API session.
  - Expected: JSON `401`.
  - Actual: `requireActiveApiUser` returned `401`.
  - Result: Pass
- Case 2:
  - Input: Blocked authenticated user.
  - Expected: JSON `403`.
  - Actual: `requireActiveApiUser` returned `403`.
  - Result: Pass
- Case 3:
  - Input: Active non-admin user on admin API helper.
  - Expected: JSON `403`.
  - Actual: `requireAdminApiUser` returned `403`.
  - Result: Pass
- Case 4:
  - Input: Registration payload containing `role: ADMIN`.
  - Expected: Account is still created as `USER` and `ACTIVE`.
  - Actual: `tests/unit/register-route.test.ts` passed.
  - Result: Pass
- Case 5:
  - Input: Profile payload with blank position.
  - Expected: Validation fails.
  - Actual: `tests/unit/validation.test.ts` passed.
  - Result: Pass

### Bugs Found
- No confirmed bugs in the covered unit scope.
- Database-backed registration/login verification remains pending until PostgreSQL is configured.

### Final Status
Pass

## Test Report: 2026-06-22 12:04

### Area Tested
Full verification after registration and API authorization updates.

### Test Cases
- Case 1:
  - Input: Prisma schema and config.
  - Expected: Prisma Client generation succeeds.
  - Actual: `npm run db:generate` passed.
  - Result: Pass
- Case 2:
  - Input: TypeScript project.
  - Expected: No type errors.
  - Actual: `npm run typecheck` passed.
  - Result: Pass
- Case 3:
  - Input: Unit test suite.
  - Expected: All tests pass.
  - Actual: `npm test` passed with 25 tests across 7 files.
  - Result: Pass
- Case 4:
  - Input: Dependency tree.
  - Expected: No known vulnerabilities.
  - Actual: `npm audit` reported 0 vulnerabilities.
  - Result: Pass
- Case 5:
  - Input: Next.js production build.
  - Expected: Build completes with auth, dashboard, admin, card, and API routes.
  - Actual: `npm run build` passed.
  - Result: Pass
- Case 6:
  - Input: Local auth pages.
  - Expected: `/login` and `/register` respond successfully.
  - Actual: Both returned HTTP 200 from the dev server.
  - Result: Pass

### Bugs Found
- No confirmed bugs in the covered static/unit/build/smoke scope.
- Live database-backed registration/login still requires `DATABASE_URL`.

### Final Status
Pass

## Test Report: 2026-06-22 12:07

### Area Tested
Admin QR management support and status transition rules.

### Test Cases
- Case 1:
  - Input: Active user status passed to block rule.
  - Expected: Blocking is allowed.
  - Actual: `getBlockUserStatusError` returned `null`.
  - Result: Pass
- Case 2:
  - Input: Removed user status passed to block rule.
  - Expected: Blocking is rejected.
  - Actual: `getBlockUserStatusError` returned an error.
  - Result: Pass
- Case 3:
  - Input: Removed user status passed to unblock rule.
  - Expected: Unblocking is rejected.
  - Actual: `getUnblockUserStatusError` returned an error.
  - Result: Pass
- Case 4:
  - Input: Removed user changed to active through profile status editing.
  - Expected: Reactivation is rejected.
  - Actual: `getProfileStatusChangeError` returned an error.
  - Result: Pass
- Case 5:
  - Input: Blocked user changed to active.
  - Expected: Unblocking is allowed.
  - Actual: `getProfileStatusChangeError` returned `null`.
  - Result: Pass

### Bugs Found
- No confirmed bugs in the covered unit scope.
- Database-backed route tests remain pending until `DATABASE_URL` is configured.

### Final Status
Pass

## Test Report: 2026-06-22 12:09

### Area Tested
Full verification after admin QR and status safety changes.

### Test Cases
- Case 1:
  - Input: Prisma schema and config.
  - Expected: Prisma Client generation succeeds.
  - Actual: `npm run db:generate` passed.
  - Result: Pass
- Case 2:
  - Input: TypeScript project.
  - Expected: No type errors.
  - Actual: `npm run typecheck` passed.
  - Result: Pass
- Case 3:
  - Input: Unit test suite.
  - Expected: All tests pass.
  - Actual: `npm test` passed with 31 tests across 8 files.
  - Result: Pass
- Case 4:
  - Input: Dependency tree.
  - Expected: No known vulnerabilities.
  - Actual: `npm audit` reported 0 vulnerabilities.
  - Result: Pass
- Case 5:
  - Input: Next.js production build.
  - Expected: Build completes.
  - Actual: `npm run build` passed.
  - Result: Pass
- Case 6:
  - Input: Local auth pages.
  - Expected: `/login` and `/register` respond successfully.
  - Actual: Both returned HTTP 200 from the refreshed dev server.
  - Result: Pass

### Bugs Found
- No confirmed bugs in the covered static/unit/build/smoke scope.
- Live database-backed admin QR generation still requires `DATABASE_URL`.

### Final Status
Pass

## Test Report: 2026-06-22 12:11

### Area Tested
Safe database-unavailable error handling.

### Test Cases
- Case 1:
  - Input: Prisma initialization error caused by missing `DATABASE_URL`.
  - Expected: Error is classified as database unavailable.
  - Actual: `isDatabaseUnavailableError` returned `true`.
  - Result: Pass
- Case 2:
  - Input: Database-unavailable response helper.
  - Expected: JSON `503` without raw database details.
  - Actual: `databaseUnavailableResponse` returned safe JSON.
  - Result: Pass
- Case 3:
  - Input: Registration route with unavailable database.
  - Expected: JSON `503`.
  - Actual: `tests/unit/register-route.test.ts` passed.
  - Result: Pass
- Case 4:
  - Input: API permission helper with unavailable database.
  - Expected: JSON `503`.
  - Actual: `tests/unit/api-permissions.test.ts` passed.
  - Result: Pass

### Bugs Found
- Previous raw Prisma 500 behavior for unconfigured local database is resolved for covered API paths.
- Live database-backed integration tests remain pending until `DATABASE_URL` is configured.

### Final Status
Pass

## Test Report: 2026-06-22 12:17

### Area Tested
Full verification and no-database smoke behavior.

### Test Cases
- Case 1:
  - Input: Prisma schema and config.
  - Expected: Prisma Client generation succeeds.
  - Actual: `npm run db:generate` passed.
  - Result: Pass
- Case 2:
  - Input: TypeScript project.
  - Expected: No type errors.
  - Actual: `npm run typecheck` passed.
  - Result: Pass
- Case 3:
  - Input: Unit test suite.
  - Expected: All tests pass.
  - Actual: `npm test` passed with 36 tests across 9 files.
  - Result: Pass
- Case 4:
  - Input: Dependency tree.
  - Expected: No known vulnerabilities.
  - Actual: `npm audit` reported 0 vulnerabilities.
  - Result: Pass
- Case 5:
  - Input: Next.js production build.
  - Expected: Build completes.
  - Actual: `npm run build` passed.
  - Result: Pass
- Case 6:
  - Input: Local `/login` and `/register`.
  - Expected: Both respond successfully.
  - Actual: Both returned HTTP 200.
  - Result: Pass
- Case 7:
  - Input: `POST /api/register` without `DATABASE_URL`.
  - Expected: Safe service-unavailable JSON response.
  - Actual: Returned HTTP 503 with safe JSON.
  - Result: Pass

### Bugs Found
- No confirmed bugs in the covered static/unit/build/smoke scope.
- Full database-backed workflow tests still require a configured PostgreSQL database.

### Final Status
Pass

## Test Report: 2026-06-22 12:20

### Area Tested
Soft-remove timestamp handling and auth setup messaging.

### Test Cases
- Case 1:
  - Input: Admin profile status update from active to removed.
  - Expected: Status data includes `removedAt`.
  - Actual: `getProfileStatusUpdateData` returned `status: REMOVED` and `removedAt`.
  - Result: Pass
- Case 2:
  - Input: Allowed status update from blocked to active.
  - Expected: Status data clears `removedAt`.
  - Actual: `getProfileStatusUpdateData` returned `removedAt: null`.
  - Result: Pass
- Case 3:
  - Input: Unchanged active status.
  - Expected: No status update data.
  - Actual: `getProfileStatusUpdateData` returned an empty object.
  - Result: Pass
- Case 4:
  - Input: TypeScript project after auth message changes.
  - Expected: No type errors.
  - Actual: `npm run typecheck` passed.
  - Result: Pass
- Case 5:
  - Input: Unit test suite.
  - Expected: All tests pass.
  - Actual: `npm test` passed with 39 tests across 9 files.
  - Result: Pass

### Bugs Found
- No confirmed bugs in the covered unit/static scope.
- Live database-backed status mutations still require a configured PostgreSQL database.

### Final Status
Pass

## Test Report: 2026-06-22 12:22

### Area Tested
Full verification after soft-remove timestamp updates.

### Test Cases
- Case 1:
  - Input: Prisma schema and config.
  - Expected: Prisma Client generation succeeds.
  - Actual: `npm run db:generate` passed.
  - Result: Pass
- Case 2:
  - Input: TypeScript project.
  - Expected: No type errors.
  - Actual: `npm run typecheck` passed.
  - Result: Pass
- Case 3:
  - Input: Unit test suite.
  - Expected: All tests pass.
  - Actual: `npm test` passed with 39 tests across 9 files.
  - Result: Pass
- Case 4:
  - Input: Dependency tree.
  - Expected: No known vulnerabilities.
  - Actual: `npm audit` reported 0 vulnerabilities.
  - Result: Pass
- Case 5:
  - Input: Next.js production build.
  - Expected: Build completes.
  - Actual: `npm run build` passed.
  - Result: Pass
- Case 6:
  - Input: Local auth pages and no-DB registration API.
  - Expected: `/login` and `/register` return HTTP 200; no-DB registration returns safe HTTP 503.
  - Actual: All smoke checks matched expected results.
  - Result: Pass

### Bugs Found
- No confirmed bugs in the covered static/unit/build/smoke scope.
- Full database-backed workflow tests still require a configured PostgreSQL database.

### Final Status
Pass

## Test Report: 2026-06-22 12:26

### Area Tested
QR download controls and safe database error wrapper.

### Test Cases
- Case 1:
  - Input: QR download button with no existing asset and not generating.
  - Expected: Button can trigger generation.
  - Actual: `canDownloadQrAsset` returned `true`.
  - Result: Pass
- Case 2:
  - Input: QR download button with no existing asset while generating.
  - Expected: Button is disabled.
  - Actual: `canDownloadQrAsset` returned `false`.
  - Result: Pass
- Case 3:
  - Input: Existing QR asset while generating.
  - Expected: Download remains available.
  - Actual: `canDownloadQrAsset` returned `true`.
  - Result: Pass
- Case 4:
  - Input: Database-unavailable error thrown inside wrapper.
  - Expected: Safe JSON HTTP 503 response.
  - Actual: `withDatabaseUnavailableResponse` returned HTTP 503.
  - Result: Pass
- Case 5:
  - Input: Unrelated error thrown inside wrapper.
  - Expected: Error is rethrown.
  - Actual: Test observed the original error.
  - Result: Pass

### Bugs Found
- SVG download was unavailable for existing QR PNGs until regeneration; this is resolved by lazy generation.
- Full live QR generation still requires a configured database-backed session.

### Final Status
Pass

## Test Report: 2026-06-22 12:28

### Area Tested
Full verification after QR and DB error handling updates.

### Test Cases
- Case 1:
  - Input: Prisma schema and config.
  - Expected: Prisma Client generation succeeds.
  - Actual: `npm run db:generate` passed.
  - Result: Pass
- Case 2:
  - Input: TypeScript project.
  - Expected: No type errors.
  - Actual: `npm run typecheck` passed.
  - Result: Pass
- Case 3:
  - Input: Unit test suite.
  - Expected: All tests pass.
  - Actual: `npm test` passed with 45 tests across 10 files.
  - Result: Pass
- Case 4:
  - Input: Dependency tree.
  - Expected: No known vulnerabilities.
  - Actual: `npm audit` reported 0 vulnerabilities.
  - Result: Pass
- Case 5:
  - Input: Next.js production build.
  - Expected: Build completes.
  - Actual: `npm run build` passed.
  - Result: Pass
- Case 6:
  - Input: Local auth pages and no-DB registration API.
  - Expected: `/login` and `/register` return HTTP 200; no-DB registration returns safe HTTP 503.
  - Actual: All smoke checks matched expected results.
  - Result: Pass

### Bugs Found
- No confirmed bugs in the covered static/unit/build/smoke scope.
- Full live QR generation and database-backed workflow tests still require a configured PostgreSQL database.

### Final Status
Pass

## Test Report: 2026-06-22 12:32

### Area Tested
Public card state mapping and read-route error hardening.

### Test Cases
- Case 1:
  - Input: Active public card user.
  - Expected: Active state.
  - Actual: `getPublicCardState` returned active.
  - Result: Pass
- Case 2:
  - Input: Blocked public card user.
  - Expected: HTTP 403 unavailable state.
  - Actual: `getPublicCardState` returned blocked state.
  - Result: Pass
- Case 3:
  - Input: Removed public card user.
  - Expected: HTTP 404 not found state.
  - Actual: `getPublicCardState` returned not-found state.
  - Result: Pass
- Case 4:
  - Input: Missing public card user.
  - Expected: HTTP 404 not found state.
  - Actual: `getPublicCardState` returned not-found state.
  - Result: Pass
- Case 5:
  - Input: TypeScript project after route hardening.
  - Expected: No type errors.
  - Actual: `npm run typecheck` passed.
  - Result: Pass

### Bugs Found
- No confirmed bugs in the covered static/unit scope.
- Live public card API redirect behavior still needs database-backed verification.

### Final Status
Pass

## Test Report: 2026-06-22 12:34

### Area Tested
Full verification after public/read API hardening.

### Test Cases
- Case 1:
  - Input: Prisma schema and config.
  - Expected: Prisma Client generation succeeds.
  - Actual: `npm run db:generate` passed.
  - Result: Pass
- Case 2:
  - Input: TypeScript project.
  - Expected: No type errors.
  - Actual: `npm run typecheck` passed.
  - Result: Pass
- Case 3:
  - Input: Unit test suite.
  - Expected: All tests pass.
  - Actual: `npm test` passed with 49 tests across 11 files.
  - Result: Pass
- Case 4:
  - Input: Dependency tree.
  - Expected: No known vulnerabilities.
  - Actual: `npm audit` reported 0 vulnerabilities.
  - Result: Pass
- Case 5:
  - Input: Next.js production build.
  - Expected: Build completes.
  - Actual: `npm run build` passed.
  - Result: Pass
- Case 6:
  - Input: Local auth pages and no-DB public APIs.
  - Expected: `/login` and `/register` return HTTP 200; no-DB public APIs return safe HTTP 503.
  - Actual: All smoke checks matched expected results.
  - Result: Pass

### Bugs Found
- No confirmed bugs in the covered static/unit/build/smoke scope.
- Full live public card, redirect, analytics, and admin API behavior still require PostgreSQL-backed verification.

### Final Status
Pass

## Test Report: 2026-06-23 12:30

### Area Tested
Local database tooling, static checks, unit tests, audit, and production build.

### Test Cases
- Case 1:
  - Input: Prisma schema and config after adding local DB verification tooling.
  - Expected: Prisma Client generation succeeds.
  - Actual: `npm run db:generate` passed.
  - Result: Pass
- Case 2:
  - Input: TypeScript project.
  - Expected: No type errors.
  - Actual: `npm run typecheck` passed.
  - Result: Pass
- Case 3:
  - Input: Unit test suite.
  - Expected: All tests pass.
  - Actual: `npm test` passed with 49 tests across 11 files.
  - Result: Pass
- Case 4:
  - Input: Dependency tree.
  - Expected: No known vulnerabilities.
  - Actual: `npm audit` reported 0 vulnerabilities.
  - Result: Pass
- Case 5:
  - Input: Next.js production build.
  - Expected: Build completes.
  - Actual: `npm run build` passed.
  - Result: Pass
- Case 6:
  - Input: Live PostgreSQL verification workflow.
  - Expected: `npm run db:migrate`, `npm run db:seed`, and `npm run verify:db` validate seeded users, QR generation, and view counting.
  - Actual: Pending because the Docker Compose database start action was aborted.
  - Result: Not run

### Bugs Found
- No confirmed bugs in the static/unit/audit/build scope.
- Live PostgreSQL-backed verification remains pending.

### Final Status
Pass

## Test Report: 2026-06-23 12:38

### Area Tested
Live PostgreSQL migration, seed, QR generation, analytics, and final verification.

### Test Cases
- Case 1:
  - Input: Local PostgreSQL service.
  - Expected: Database container is running and healthy.
  - Actual: `docker-compose up -d db` reported the `your_company_name-qr-code-db` container running.
  - Result: Pass
- Case 2:
  - Input: Prisma migration workflow.
  - Expected: Initial migration applies successfully.
  - Actual: `npm run db:migrate` applied `20260622090000_init`.
  - Result: Pass
- Case 3:
  - Input: Seed workflow.
  - Expected: Demo admin and user accounts are created or updated.
  - Actual: `npm run db:seed` passed.
  - Result: Pass
- Case 4:
  - Input: Live database verifier.
  - Expected: Seeded users exist, QR PNG generation succeeds, and card view count increments.
  - Actual: `npm run verify:db` returned `ok: true`, public URL `http://localhost:3000/card/amina-green`, and view count changed from 0 to 1.
  - Result: Pass
- Case 5:
  - Input: TypeScript project, unit tests, dependency audit, and production build after Prisma config fix.
  - Expected: All checks pass.
  - Actual: `npm run typecheck`, `npm test`, `npm audit`, and `npm run build` passed.
  - Result: Pass

### Bugs Found
- Prisma CLI initially did not load `.env.local`; fixed by loading `.env.local` before `.env` in `prisma.config.ts`.
- Prisma migrate and seed required escalated execution in this sandbox because Prisma/tsx accessed user cache or IPC paths outside the workspace.

### Final Status
Pass

## Test Report: 2026-06-23 13:19

### Area Tested
Public card API sanitization and final smoke verification.

### Test Cases
- Case 1:
  - Input: Public card API sanitizer.
  - Expected: Public card payload includes only public card fields.
  - Actual: `toPublicCardUser` returned only email, name, position, phone, company, website, image URLs, slug, and socials.
  - Result: Pass
- Case 2:
  - Input: Public card API runtime payload.
  - Expected: No `passwordHash`, `role`, `status`, `qrCodeUrl`, timestamps, or internal user ID.
  - Actual: `GET /api/card/amina-green` returned no forbidden fields.
  - Result: Pass
- Case 3:
  - Input: Public pages and public API.
  - Expected: `/login`, `/register`, `/card/amina-green`, and `/api/card/amina-green` return HTTP 200.
  - Actual: All four routes returned HTTP 200.
  - Result: Pass
- Case 4:
  - Input: TypeScript project, unit tests, dependency audit, and production build after sanitizer fix.
  - Expected: All checks pass.
  - Actual: `npm run typecheck`, `npm test`, `npm audit`, and `npm run build` passed.
  - Result: Pass

### Bugs Found
- Public card API exposed raw user fields including `passwordHash`; fixed by returning a public-safe allow-listed payload.

### Final Status
Pass

## Test Report: 2026-06-23 13:48

### Area Tested
Safe user payloads, runtime flows, database verification, and final build.

### Test Cases
- Case 1:
  - Input: User payload select definitions.
  - Expected: Client/API safe user payloads do not include password hashes.
  - Actual: `tests/unit/user-selects.test.ts` passed and broad user selects were replaced with allow-listed selects.
  - Result: Pass
- Case 2:
  - Input: Removed-account QR generation rule.
  - Expected: Removed users cannot regenerate QR codes.
  - Actual: Unit test passed and runtime verifier received HTTP 409 for removed-user QR generation.
  - Result: Pass
- Case 3:
  - Input: Runtime verifier against local app.
  - Expected: Auth, permissions, registration, admin user lifecycle, upload validation, QR generation, public card, public API sanitization, and analytics increment all work over HTTP.
  - Actual: `npm run verify:runtime` passed against `http://localhost:3001`; seeded user views increased from 3 to 4.
  - Result: Pass
- Case 4:
  - Input: Live database verifier.
  - Expected: Seeded users exist, QR generation succeeds, and card view count increments.
  - Actual: `npm run verify:db` passed; view count changed from 4 to 5.
  - Result: Pass
- Case 5:
  - Input: Final static, unit, audit, and production checks.
  - Expected: All checks pass.
  - Actual: `npm run typecheck`, `npm test`, `npm audit`, and `npm run build` passed.
  - Result: Pass

### Bugs Found
- Full Prisma user records could be passed to client components. Fixed with shared allow-listed selects.
- QR generation API allowed direct requests for removed users. Fixed with a removed-status guard.

### Final Status
Pass

## Test Report: 2026-06-23 14:01

### Area Tested
Profile edit validation and final static/build checks.

### Test Cases
- Case 1:
  - Input: Existing profile data with `null` optional image/logo/contact fields.
  - Expected: Server validation accepts nullable optional fields as omitted values.
  - Actual: `profileUpdateSchema` accepted the payload and normalized optional nullable fields.
  - Result: Pass
- Case 2:
  - Input: Active user PATCH request for their own profile.
  - Expected: Server route authorizes the user, updates profile fields, and preserves old slugs as redirects when the slug changes.
  - Actual: `tests/unit/user-route.test.ts` verified a successful `PATCH /api/users/[id]` profile update path and slug redirect creation.
  - Result: Pass
- Case 3:
  - Input: Final TypeScript and unit test suite.
  - Expected: No type errors and all tests pass.
  - Actual: `npm run typecheck` passed; `npm test` passed with 56 tests across 13 files.
  - Result: Pass
- Case 4:
  - Input: Dependency audit and production build.
  - Expected: No known vulnerabilities and build completes.
  - Actual: `npm audit` reported 0 vulnerabilities; `npm run build` passed.
  - Result: Pass

### Bugs Found
- Optional profile fields carrying `null` from existing database records could be rejected by validation. Fixed in `lib/validation.ts`.

### Final Status
Pass

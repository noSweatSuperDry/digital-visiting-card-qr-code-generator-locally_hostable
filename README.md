# your_company_name QR ID Card System

Next.js application for company-managed QR-based digital ID cards. Users edit a public digital card and generate a QR code that points to `/card/[slug]`. Admins manage users, statuses, QR generation, and usage analytics.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- NextAuth Credentials auth
- Prisma with PostgreSQL
- QR generation with `qrcode`
- Icons with `lucide-react`
- Local development image uploads under `public/uploads`

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` or `.env` from `.env.example` and set:

   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DB"
   NEXTAUTH_SECRET="replace-with-a-random-secret"
   NEXTAUTH_URL="http://localhost:3000"
   PUBLIC_APP_URL="http://localhost:3000"
   CARD_VIEW_DEDUP_WINDOW_SECONDS="300"
   ```

3. Generate Prisma Client and run the database migration:

   ```bash
   npm run db:up
   npm run db:generate
   npm run db:migrate
   ```

4. Seed demo accounts:

   ```bash
   npm run db:seed
   ```

   Demo credentials:

   ```text
   admin@example.com / Admin123!
   user@example.com / User123!
   ```

5. Start development:

   ```bash
   npm run dev
   ```

6. Verify seeded database flows:

   ```bash
   npm run verify:db
   ```

   This checks the seeded admin/user accounts, QR generation, and card view analytics against the configured PostgreSQL database.

7. Verify runtime flows with the dev server running:

   ```bash
   npm run dev
   VERIFY_RUNTIME_BASE_URL="http://localhost:3000" npm run verify:runtime
   ```

   If Next.js starts on another port, use that port for `VERIFY_RUNTIME_BASE_URL`. This checks login, permissions, registration, profile editing, admin user lifecycle, image upload validation, QR generation, public card loading, public API sanitization, and analytics counting over HTTP.

## Main Routes

- `/login`
- `/register`
- `/dashboard`
- `/dashboard/profile`
- `/dashboard/qr`
- `/admin`
- `/admin/users`
- `/admin/users/[id]`
- `/card/[slug]`

## Card Profile Requirements

Every public card requires:

- Full name
- Position/title
- Email
- Public slug

Admins can add users from `/admin/users`. Users can also self-register at `/register`; self-registration always creates an active `USER` account and ignores role/status escalation input.

## Testing

Run unit tests:

```bash
npm test
```

Run TypeScript validation:

```bash
npm run typecheck
```

Run database-backed verification after `DATABASE_URL`, migrations, and seed data are ready:

```bash
npm run verify:db
```

Run runtime verification after the dev server is ready:

```bash
VERIFY_RUNTIME_BASE_URL="http://localhost:3000" npm run verify:runtime
```

## Deployment

Set production environment variables in the hosting provider. Run Prisma migrations against the production PostgreSQL database before starting the app. `PUBLIC_APP_URL` must be the production domain so generated QR codes point to stable public card URLs.

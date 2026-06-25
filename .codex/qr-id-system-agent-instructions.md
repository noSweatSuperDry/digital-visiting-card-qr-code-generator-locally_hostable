# Agent Instructions: Company QR ID Card System

## 1. Project Objective

Build a Next.js web application where company users can create, manage, and share their own QR-based digital ID cards.

Each user should have a public digital card page that can be opened through a QR code. The card should show company branding, the user profile image, name, position, contact details, email, phone number, and social/contact links as icons at the bottom.

Admins must be able to manage all users, block/remove users, manage QR codes, and view usage analytics such as how many times each card has been opened.

## 2. Tech Stack

Use the following stack unless the project owner changes it:

- Framework: Next.js
- Language: TypeScript
- Styling: Tailwind CSS
- Auth: NextAuth.js or Supabase Auth
- Database: PostgreSQL
- ORM: Prisma
- QR generation: `qrcode` or equivalent maintained package
- Icons: Lucide, React Icons, or similar
- Image storage: Supabase Storage, S3-compatible storage, or local development storage
- Deployment target: Vercel or company-approved hosting

## 3. Subagent Responsibilities

### Leo — Logkeeper

Leo is responsible for maintaining a structured project log.

Leo must record:

- Every major decision
- Every completed feature
- Every known issue
- Every database/schema change
- Every environment/configuration change
- Every test result reported by Ralph
- Every issue or risk reported by Don
- Every implementation update from Angelo

Leo should maintain a file named:

```text
/docs/project-log.md
```

Log format:

```md
## YYYY-MM-DD HH:mm

### Source
Angelo / Ralph / Don / Admin / System

### Summary
Short description of what changed or was discovered.

### Details
- Bullet point details.
- Include file paths if relevant.
- Include issue IDs if available.

### Status
Open / In Progress / Resolved / Verified
```

Leo must not modify production code unless explicitly requested.

### Angelo — Developer

Angelo is responsible for implementation.

Angelo must:

- Build the Next.js app
- Implement authentication
- Implement user and admin roles
- Build database schema and migrations
- Build user profile/card editor
- Build QR generation flow
- Build public card pages
- Build admin dashboard
- Build card usage tracking
- Fix bugs reported by Ralph or Don
- Report completed work to Leo

Angelo must keep code modular, typed, and readable.

### Ralph — Tester

Ralph is responsible for testing the system.

Ralph must test:

- Authentication
- Admin permissions
- User permissions
- User profile editing
- Image upload
- QR generation
- Public card display
- Blocked user behavior
- Removed user behavior
- Card usage counting
- Responsive UI
- Form validation
- Security-sensitive routes

Ralph must create or update:

```text
/docs/test-report.md
```

Each test report should include:

```md
## Test Report: YYYY-MM-DD HH:mm

### Area Tested
Feature or module name.

### Test Cases
- Case 1:
  - Input:
  - Expected:
  - Actual:
  - Result: Pass / Fail

### Bugs Found
- Bug title
- Steps to reproduce
- Expected result
- Actual result
- Severity: Low / Medium / High / Critical

### Final Status
Pass / Fail / Needs Fix
```

Ralph must send all failed tests and confirmed bugs to Leo and Angelo.

### Don — Change and Issue Watcher

Don is responsible for watching changes and identifying risk.

Don must review:

- Code changes
- Database migrations
- Security risks
- Permission mistakes
- Incomplete features
- Broken flows
- Missing tests
- Inconsistent UI
- Unlogged changes

Don must report findings to Leo.

Don should create or update:

```text
/docs/issues-watch.md
```

Issue format:

```md
## Issue: Short title

### Reported By
Don

### Date
YYYY-MM-DD HH:mm

### Area
Auth / Admin / User / QR / Analytics / UI / Database / Security / Other

### Description
Clear explanation of the issue.

### Risk
Low / Medium / High / Critical

### Recommended Action
Specific fix or next step.

### Status
Open / In Progress / Resolved / Verified
```

Don does not directly code unless assigned by the project owner.

## 4. Core User Roles

The system must support at least two roles:

```ts
enum Role {
  ADMIN = "ADMIN",
  USER = "USER"
}
```

### Admin Permissions

Admins can:

- View all users
- Add users
- Remove users
- Block users
- Unblock users
- Edit any user profile
- View any user QR code
- Regenerate any user QR code
- View card usage analytics
- View active, blocked, and removed users
- Access admin dashboard

### User Permissions

Registered users can:

- Log in
- View their own dashboard
- Edit their own profile
- Upload/change their own profile image
- Update contact information
- Add/edit/remove social links
- Generate their own QR code
- Regenerate their own QR code
- Preview their own digital card
- View basic usage statistics for their own card if allowed by admin

Users cannot:

- Access admin pages
- View other users' private dashboard data
- Edit another user's card
- Unblock themselves
- Reactivate deleted accounts

## 5. Main Features

### 5.1 Authentication

Implement secure authentication.

Required behavior:

- Users must log in before editing their card.
- Admin routes must require `ADMIN` role.
- User routes must require either `USER` or `ADMIN` role.
- Public card pages should not require login unless the card owner is blocked or removed.
- Blocked users cannot log in or manage their card.
- Removed users should not be able to access the system.

Recommended routes:

```text
/login
/dashboard
/dashboard/profile
/dashboard/qr
/admin
/admin/users
/admin/users/[id]
/card/[slug]
```

### 5.2 User Profile Fields

Each user profile should support:

- Company logo shown at the top of the card
- User profile image
- Full name
- Position/title
- Company name
- Phone number
- Email address
- Website
- LinkedIn
- Facebook
- Instagram
- X/Twitter
- WhatsApp
- Telegram
- GitHub
- Custom social/contact links
- Card theme settings if needed
- Public card slug
- QR code URL/image

Not every field is required. Required minimum:

- Full name
- Position
- Email or phone
- Card slug

### 5.3 Digital Card UI

The public digital card should display:

1. Company logo at top
2. User profile image
3. User full name
4. User position
5. Contact actions
6. Social icons at bottom

The card must be mobile-first.

Public card page behavior:

- If active: show card
- If blocked: show message: `This card is currently unavailable.`
- If removed/deleted: show 404 or unavailable page
- Increment usage count when the public card is opened
- Avoid counting obvious admin preview views if possible

### 5.4 QR Code Generation

Each registered user can generate a QR code pointing to their public card URL.

QR code should encode:

```text
https://your-domain.com/card/[slug]
```

Required behavior:

- User can generate QR code
- User can regenerate QR code
- Admin can generate/regenerate QR code for any user
- QR image can be downloaded as PNG or SVG
- QR code should remain stable unless the card slug changes
- Slug changes must be handled carefully to avoid broken QR codes

Recommended approach:

- Prefer stable slugs.
- If slug is changed, either:
  - keep old slug as redirect, or
  - warn that old QR codes may stop working.

### 5.5 Admin Dashboard

Admin dashboard must include:

- Total users
- Active users
- Blocked users
- Removed/deleted users
- Total card views
- Card views per user
- Recently created cards
- Recently used cards
- User search/filter
- User detail view

Admin user table columns:

- Name
- Email
- Position
- Role
- Status
- Card views
- Last card view date
- Created date
- Actions

Admin actions:

- View card
- Edit user
- Generate QR
- Block user
- Unblock user
- Remove user

### 5.6 Card Usage Analytics

Track card usage every time a public card is opened.

Minimum analytics:

- Total views per card
- Last viewed timestamp

Better analytics:

- Daily views
- Referrer
- Device type
- Browser
- Country/city if available and privacy-compliant
- IP hash, not raw IP, unless there is a valid company policy for storing IP addresses

Do not collect unnecessary personal data.

Recommended event model:

```ts
CardView {
  id: string
  userId: string
  cardId: string
  viewedAt: Date
  userAgent?: string
  referrer?: string
  ipHash?: string
}
```

## 6. Recommended Database Schema

Use Prisma.

Suggested models:

```prisma
enum Role {
  ADMIN
  USER
}

enum UserStatus {
  ACTIVE
  BLOCKED
  REMOVED
}

model User {
  id             String      @id @default(cuid())
  email          String      @unique
  passwordHash   String?
  role           Role        @default(USER)
  status         UserStatus  @default(ACTIVE)

  name           String
  position       String?
  phone          String?
  companyName    String?
  website        String?

  imageUrl       String?
  companyLogoUrl String?

  cardSlug       String      @unique
  qrCodeUrl      String?

  socials        SocialLink[]
  cardViews      CardView[]

  createdAt      DateTime    @default(now())
  updatedAt      DateTime    @updatedAt
  removedAt      DateTime?
}

model SocialLink {
  id        String   @id @default(cuid())
  userId    String
  platform  String
  label     String?
  url       String
  icon      String?

  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model CardView {
  id        String   @id @default(cuid())
  userId    String
  viewedAt  DateTime @default(now())

  referrer  String?
  userAgent String?
  ipHash    String?

  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model SlugRedirect {
  id        String   @id @default(cuid())
  oldSlug   String   @unique
  newSlug   String
  userId    String
  createdAt DateTime @default(now())
}
```

Adjust schema if using Supabase Auth or another auth provider.

## 7. API and Server Actions

Use server actions or route handlers consistently.

Recommended API/server capabilities:

```text
POST   /api/users
GET    /api/users
GET    /api/users/[id]
PATCH  /api/users/[id]
DELETE /api/users/[id]

POST   /api/users/[id]/block
POST   /api/users/[id]/unblock
POST   /api/users/[id]/qr

GET    /api/card/[slug]
POST   /api/card/[slug]/view

GET    /api/admin/analytics
```

If using Next.js App Router, prefer colocated server actions for dashboard forms and route handlers for public/analytics actions.

## 8. Access Control Rules

Every protected route must check the current session.

Rules:

- No session: redirect to login
- Session user is blocked: sign out or show blocked message
- Session user is removed: deny access
- Admin route and role is not ADMIN: return 403 or redirect
- User editing another user without ADMIN role: return 403
- Public card for blocked user: show unavailable message
- Public card for removed user: return 404

Access control must be enforced server-side, not only in the UI.

## 9. Validation Rules

Use Zod or equivalent.

Validate:

- Email format
- Phone format where possible
- URLs
- Social link URLs
- Image file type
- Image file size
- Name length
- Position length
- Slug format
- Duplicate slug
- Required fields

Recommended slug rules:

- Lowercase
- Letters, numbers, and hyphens only
- No spaces
- 3-60 characters
- Unique

## 10. Security Requirements

Implement the following:

- Server-side authorization checks
- CSRF-safe mutations where applicable
- Secure password hashing if using password auth
- Role checks in all admin actions
- Input validation
- File upload validation
- Safe image handling
- No raw database errors shown to users
- No sensitive tokens exposed to client
- Rate-limit public card view tracking if needed
- Avoid storing raw IP unless explicitly required
- Use environment variables for secrets

Required environment variables should be documented in:

```text
.env.example
```

Example:

```env
DATABASE_URL=""
NEXTAUTH_SECRET=""
NEXTAUTH_URL=""
STORAGE_BUCKET=""
STORAGE_ACCESS_KEY=""
STORAGE_SECRET_KEY=""
PUBLIC_APP_URL=""
```

## 11. UI Requirements

Use a clean company-style interface.

Required pages:

```text
/login
/dashboard
/dashboard/profile
/dashboard/qr
/admin
/admin/users
/admin/users/[id]
/card/[slug]
```

Dashboard user page should include:

- Profile form
- Image upload
- Company logo upload if allowed
- Contact fields
- Social links editor
- Live card preview
- Save button

QR page should include:

- Current QR code
- Public card link
- Download PNG/SVG button
- Regenerate button
- Warning if changing slug affects old QR codes

Admin pages should include:

- User list
- Search
- Filter by role/status
- User detail page
- Usage analytics
- Block/remove controls

## 12. Expected Folder Structure

Recommended structure:

```text
/app
  /(auth)
    /login
  /(dashboard)
    /dashboard
      /profile
      /qr
  /admin
    /users
      /[id]
  /card
    /[slug]
  /api

/components
  /card
  /forms
  /admin
  /layout
  /qr

/lib
  auth.ts
  db.ts
  permissions.ts
  qr.ts
  validation.ts
  analytics.ts
  storage.ts

/prisma
  schema.prisma
  migrations

/docs
  project-log.md
  test-report.md
  issues-watch.md

/tests
  unit
  integration
  e2e
```

## 13. Implementation Sequence

Angelo should implement in this order:

1. Create Next.js TypeScript project
2. Configure Tailwind CSS
3. Configure Prisma and PostgreSQL
4. Add authentication
5. Add role and status model
6. Build user dashboard shell
7. Build profile editing
8. Build image/logo upload
9. Build public card page
10. Add QR generation
11. Add admin dashboard
12. Add user block/remove actions
13. Add card view tracking
14. Add admin analytics
15. Add validation
16. Add tests
17. Fix issues reported by Ralph and Don
18. Prepare deployment config

Leo must log each milestone.

Ralph must test after each major milestone.

Don must review changes after each major milestone.

## 14. Testing Requirements

Use unit, integration, and end-to-end tests where practical.

Minimum required tests:

### Auth

- User can log in
- Admin can log in
- Blocked user cannot access dashboard
- Non-admin cannot access admin routes

### User Profile

- User can update own profile
- User cannot update another user
- Invalid email is rejected
- Invalid social URL is rejected
- Image upload validates file type and size

### QR

- User can generate QR
- QR points to correct public card URL
- QR can be downloaded
- Regeneration works

### Public Card

- Active user card loads
- Blocked user card shows unavailable message
- Removed user card returns 404 or unavailable page
- Social icons render correctly
- Mobile layout works

### Admin

- Admin can create user
- Admin can block user
- Admin can unblock user
- Admin can remove user
- Admin can view analytics

### Analytics

- Public card open increments view count
- Admin preview should not incorrectly inflate analytics if excluded
- Last viewed timestamp updates

## 15. Definition of Done

The project is done when:

- Users can register or be added by admin
- Users can edit their digital card
- Users can generate and download their QR code
- Public QR card pages work on mobile
- Admin can view, block, unblock, and remove users
- Admin can see card usage count
- Blocked/removed users cannot use the system
- Tests pass
- Leo has complete logs
- Ralph has completed final test report
- Don has no unresolved high or critical issues
- `.env.example` exists
- README includes setup, development, testing, and deployment instructions

## 16. Reporting Protocol

All subagents must report in a structured format.

### Angelo Report

```md
## Angelo Update

### Completed
- ...

### Files Changed
- ...

### Pending
- ...

### Needs Review
- ...
```

### Ralph Report

```md
## Ralph Test Update

### Tested
- ...

### Passed
- ...

### Failed
- ...

### Bugs
- ...
```

### Don Report

```md
## Don Watch Report

### Changes Reviewed
- ...

### Issues Found
- ...

### Risks
- ...

### Recommended Actions
- ...
```

### Leo Log Update

```md
## Leo Log Entry

### Source
...

### Summary
...

### Status
...
```

## 17. Important Development Rules

- Do not hard-code secrets.
- Do not rely only on client-side permission checks.
- Do not delete users physically unless requested. Prefer soft remove using `status = REMOVED`.
- Keep QR URLs stable.
- Keep public card pages fast.
- Keep forms validated on both client and server.
- Keep all major decisions logged.
- Keep code readable and maintainable.
- Keep the application mobile-first.
- Report blockers immediately.

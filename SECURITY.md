# Security

## Authentication

- Passwords hashed with bcrypt (cost 12), never stored or logged in
  plain text (`src/lib/auth/password.ts`).
- Sessions are **opaque random tokens** (32 bytes, base64url), not JWTs —
  only their SHA-256 hash is stored (`Session.tokenHash`), so a database
  read is required to validate a session and a session can be revoked
  instantly (logout, admin deactivation) without a token-blocklist.
  Cookie is `httpOnly`, `sameSite: lax`, `secure` in production.
- Login timing doesn't reveal whether an email is registered: a bcrypt
  compare always runs, against a precomputed dummy hash when no user
  matches (`DUMMY_HASH` in `password.ts`).
- Registration and login are rate-limited by IP (+email for login) via
  an in-memory limiter (`lib/rateLimit.ts`) — see "Known limitations"
  below for why that's a real constraint, not a false sense of security.

## Authorization

- Two roles: `USER`, `ADMIN`. `requireUser()`/`requireAdmin()`
  (`lib/auth/guards.ts`) gate every dashboard/admin layout.
- **Every Server Action independently calls `requireUser()`/
  `requireAdmin()`**, not just the page that happens to render its
  trigger — Server Actions are directly-callable RPC endpoints
  (Next.js exposes a stable action ID a client could invoke without
  ever rendering the page), so page-level gating alone would be
  insufficient. Audited across `lib/actions/*.ts` and
  `lib/pipeline/*.ts`'s admin-triggered paths.
- User-scoped mutations (watchlist, alert rules, reports, settings)
  filter by `userId` **in the database query itself**
  (`WHERE id = ? AND userId = ?`), not just after fetching — closes
  IDOR paths where a user could pass another user's row ID.
- `/dashboard/story/[slug]` 404s any event that isn't `PUBLISHED` for
  everyone (there's no separate admin-preview mode yet) — a
  `PENDING_REVIEW`/`REJECTED` story is only visible via `/admin/stories`.
- Admins can't deactivate or demote their own account
  (`lib/actions/admin-users.ts`) — prevents accidental lockout.

## Input validation

Every form and Server Action validates input with zod
(`lib/validation/*.ts`) before touching the database. AI-generated
content gets a second validation pass — `analyzeEventResultSchema`
(`lib/ai/schemas.ts`) rejects malformed or out-of-range model output
before it's written, regardless of what the prompt asked for (see
AI_PIPELINE.md).

## Transport & headers

- `next.config.ts` sets `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`,
  `Permissions-Policy` (camera/mic/geolocation all denied), and a
  same-origin `Content-Security-Policy` **in production only** (kept off
  in dev so Turbopack's tooling isn't affected).
- `X-Frame-Options` and CSP's `frame-ancestors` are **intentionally
  unset** — this app is designed to be iframed into the existing company
  site (spec §26). Set `frame-ancestors` to the real parent origin once
  you know it, before a production launch — see DEPLOYMENT.md.
- CSRF: Server Actions get Next.js's built-in same-origin/action-token
  protection automatically. The Stripe webhook verifies its signature
  (`stripe.webhooks.constructEvent`) against the raw request body;
  without a valid signature it's rejected before any data is touched.
- Cron routes (`/api/cron/*`) require
  `Authorization: Bearer $CRON_SECRET` and refuse to run at all if
  `CRON_SECRET` is unset — fails closed, not open.

## Secrets

- Every secret is read from `process.env` server-side only. No
  `NEXT_PUBLIC_*` variable in this app carries anything sensitive (only
  `NEXT_PUBLIC_APP_URL`, checked in CI-adjacent testing —
  `grep -rn NEXT_PUBLIC src/`).
- `.env` is gitignored; `.env.example` ships placeholders only.
- The AI, Stripe and email clients are all constructed lazily and throw
  a catchable, specific error when their key is missing rather than
  silently no-op'ing or crashing at import time — every caller handles
  that case explicitly (mock provider, disabled checkout button,
  console-log email).

## Audit logging

`AuditLog` (`lib/audit.ts`) records every authentication event (login,
failed login, logout, registration), every admin action (source/company/
person CRUD, story approve/reject/edit, user role/active changes,
pipeline runs), and every watchlist/alert/billing change — with actor,
action, target, and metadata. Logging failures are caught and never
block the action they're describing (`writeAuditLog` swallows its own
errors, logging to console instead).

## Known limitations

Documented here deliberately rather than left implicit:

- **Rate limiting is in-memory, per-process.** Fine for a single-instance
  deployment; horizontally scaling behind a load balancer needs a shared
  store (Redis/Upstash) — the call sites don't need to change, only
  `lib/rateLimit.ts`'s internals.
- **No password-reset flow yet.** Registration/login/change-password (while
  authenticated) are implemented; "forgot password" is not — see
  ROADMAP.md.
- **Stripe integration is unverified against a live account** (no test
  keys available in this build environment) — written to the standard
  SDK pattern, but confirm against a real Stripe test account before
  relying on it. See DEPLOYMENT.md.
- **No 2FA.** Single-factor (password) auth only.
- **No CAPTCHA/bot-mitigation on public forms** beyond IP rate limiting.

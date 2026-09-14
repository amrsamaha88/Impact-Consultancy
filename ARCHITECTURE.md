# Architecture

## Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 16 (App Router, Turbopack) | Server Components + Server Actions cover almost the entire app without a separate API layer; Route Handlers fill in where a real HTTP endpoint is needed (webhooks, cron, streaming) |
| Language | TypeScript, strict | |
| Styling | Tailwind CSS v4 | Design tokens defined once in `src/app/globals.css`, see the brand palette note there |
| Database | PostgreSQL | Relational integrity matters here — sources, events, entities and scores are all cross-referenced |
| ORM | Prisma 7 | Note: Prisma 7 changed the runtime story — see "Prisma 7 and driver adapters" below |
| Auth | Hand-rolled (bcrypt + DB-backed opaque session tokens) | See "Why not NextAuth" below |
| AI | Anthropic Claude, behind a provider abstraction | See AI_PIPELINE.md |
| Email | Resend, behind a provider abstraction | Console fallback in dev |
| Payments | Stripe | Checkout + webhook, unverified against a live account in this build environment |
| Testing | Vitest (unit/integration) + Playwright (e2e) | |

This repo was greenfield at the start of this build — the only prior
content was a static marketing site for "Impact Business Consulting"
(preserved under `legacy-site/`), whose brand palette and company facts
informed Impact Intelligence's design system and footer copy.

## App structure

```
src/app/
  (marketing)/          public site: homepage, pricing, legal, SEO pillar pages
  (auth)/                login, register (shared dark-card layout)
  onboarding/             post-registration profile/interests wizard
  dashboard/              the authenticated product (requireUser in layout.tsx)
  admin/                  admin-only panel (requireAdmin in layout.tsx)
  api/                    route handlers: ask (streaming), cron/*, stripe/*,
                          email/unsubscribe, health
  robots.ts, sitemap.ts   Next's file-convention SEO endpoints
  proxy.ts                fast anonymous-visitor redirect (see below)

src/lib/
  ai/                     provider abstraction, prompts, Claude adapter, mock adapter
  pipeline/               ingest -> dedupe -> analyze -> quality gate -> publish -> alerts
  sources/connectors/     per-ingest-method fetchers (RSS today; add more here)
  intelligence/           feed personalization, retrieval (for Ask AI), story-card mapping
  email/                  provider abstraction + daily brief template
  stripe/                 lazy client + checkout/webhook logic
  auth/                   password hashing, session, route guards
  actions/                every Server Action, grouped by feature area
  validation/             zod schemas, one file per form/feature area

src/components/
  ui/                     Button, Card, Badge, Input — the design system primitives
  dashboard/, admin/, marketing/, intelligence/, ask/, onboarding/, auth/, markets/
                          feature-area components

prisma/
  schema.prisma           the full data model (see DATABASE.md)
  seeds/                  reference.ts (countries/industries/plans), admin-user.ts,
                          demo-content.ts (labeled demo dataset)

tests/
  unit/                   vitest — pure logic + a DB-backed pipeline integration test
  e2e/                    playwright — the core user journey
```

## Why not NextAuth

This build targets Next.js 16.3.5 and React 19.2 — released far enough
ahead of most auth libraries' tested compatibility matrices that pulling
in NextAuth/Auth.js risked spending the session's time on integration
breakage rather than on the product. A hand-rolled auth layer is also
easier to audit end-to-end for a security-sensitive product: bcrypt
password hashing (`lib/auth/password.ts`), opaque random session tokens
stored as SHA-256 hashes in a `Session` table (`lib/auth/session.ts` —
revocable, unlike a self-contained JWT), and small composable guards
(`requireUser`/`requireAdmin`/`getOptionalUser` in `lib/auth/guards.ts`)
used consistently in every layout, page, and Server Action. If you'd
rather standardize on NextAuth/Auth.js later, the `User`/`Session` tables
are ordinary enough to adapt.

## Prisma 7 and driver adapters

Prisma 7 (released after this build's training-data cutoff for many
assumptions) removed schema-level `datasource.url` and now requires an
explicit **driver adapter** passed to `new PrismaClient()` at runtime —
`new PrismaClient()` with no arguments throws
`PrismaClientInitializationError`. This build uses `@prisma/adapter-pg`
with a `pg` connection pool (`src/lib/db.ts`), and connection
configuration for the CLI (migrate/generate/studio) lives in
`prisma.config.ts`, not in `schema.prisma`. If you're used to older
Prisma versions, this is the one thing most likely to surprise you —
see the Prisma 7 release notes before changing `src/lib/db.ts`.

## Server Actions vs. Route Handlers

Almost every mutation in the app (register, login, onboarding, watchlist,
alerts, admin story review, admin source CRUD, settings, billing checkout)
is a Server Action — colocated with its validation in `lib/actions/*.ts`,
gets Next's built-in same-origin CSRF protection for free, and needs no
separate API route. Route Handlers exist only where a real HTTP contract
is required:

- `POST /api/ask` — needs to stream a response body to the client
- `POST /api/stripe/webhook` — needs the raw request body for signature verification
- `GET /api/cron/*` — external schedulers hit these directly
- `GET /api/email/unsubscribe` — a plain link clicked from an email client
- `GET /api/health` — uptime monitoring

## `proxy.ts` (formerly `middleware.ts`)

Next.js 16 renamed the middleware convention to `proxy.ts` and moved it
onto the Node.js runtime (the `edge` runtime is no longer supported
there). This app's `proxy.ts` does a **fast, non-authoritative** check —
does a session cookie exist? — and redirects anonymous requests to
`/dashboard/*` and `/admin/*` to `/login` before any page rendering
happens. It deliberately does *not* validate the session against the
database (that would mean a DB round trip on every request, including
ones proxy.ts doesn't even need to gate). The authoritative check —
session validity, revocation, role — happens once per request in
`dashboard/layout.tsx` and `admin/layout.tsx` via `requireUser()` /
`requireAdmin()`, and every Server Action re-checks independently (see
SECURITY.md) since actions are directly-callable RPC endpoints, not
protected by which page happened to render the button that called them.

## Personalization

`lib/intelligence/feed.ts` implements §22's requirement that "two users
should NOT necessarily receive the same briefing." Rather than a
database-side weighted query, it pulls a bounded candidate window of
recent published events and re-ranks them in-memory by Egypt Impact
Score + industry/country/persona/topic match + a recency decay
(`scoreEventForUser`, unit-tested). This is intentionally simple and
cheap at this data scale; a materialized/precomputed scoring table is the
natural upgrade once the published-event volume grows — see ROADMAP.md.

## Embeddability

Per spec, this platform needs to slot into an existing company website
later (as `/intelligence` or a subdomain). Concretely, that means:
`next.config.ts` never sets `X-Frame-Options` and its CSP never sets
`frame-ancestors` by default (see SECURITY.md for what to set once you
know the actual embedding origin), and every feature area is a normal
Next.js route with no assumption about being the top-level site — see
DEPLOYMENT.md for the two embedding approaches (reverse-proxy path vs.
subdomain).

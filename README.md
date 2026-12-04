# SILA Intelligence

> Know what happened. Understand why it matters. See what's coming next.

AI-powered business, economic and political intelligence platform focused
on Egypt — built for entrepreneurs, CEOs, CFOs, investors, bankers,
consultants and government officials. For every important development, the
platform doesn't just report what happened: it explains why it matters, what
it means for Egypt, who's affected, whether it's a risk or an opportunity,
and what to watch next — with an Egypt Impact Score (0–10) on every major
story and full source attribution.

This is a real, running product: Next.js 16 App Router, PostgreSQL/Prisma,
a Claude-powered intelligence pipeline, an admin review panel, Ask Impact
AI (a RAG chat over the platform's own published intelligence), watchlists
and alerts, daily email briefs, and Stripe subscription billing.

**Companion docs** — read these for the areas they cover:

| Doc | Covers |
|---|---|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Tech stack, app structure, key design decisions |
| [DATABASE.md](./DATABASE.md) | Data model, relationships, migration workflow |
| [AI_PIPELINE.md](./AI_PIPELINE.md) | How intelligence gets from raw sources to a published, scored story |
| [SOURCE_MANAGEMENT.md](./SOURCE_MANAGEMENT.md) | Source credibility model, adding real sources/connectors |
| [DEPLOYMENT.md](./DEPLOYMENT.md) | Deploying, cron setup, embedding into an existing site |
| [SECURITY.md](./SECURITY.md) | Auth, session, rate limiting, RBAC, known limitations |
| [ENVIRONMENT_VARIABLES.md](./ENVIRONMENT_VARIABLES.md) | Every env var, what it does, where it's used |
| [ROADMAP.md](./ROADMAP.md) | Phase 1/2/3 scope and what's genuinely done vs. stubbed |
| [PROGRESS.md](./PROGRESS.md) | Running build log for this implementation |

## Quick start

### 1. Prerequisites

- Node.js 22+
- PostgreSQL 16+ (local, Docker, or hosted)

### 2. Install and configure

```bash
npm install
cp .env.example .env
# edit .env — at minimum set DATABASE_URL to a real Postgres connection string
```

### 3. Create the database schema and seed data

```bash
npm run db:migrate   # creates tables from prisma/schema.prisma
npm run db:seed      # reference data (countries/industries/plans) + an
                      # admin account + a labeled demo intelligence dataset
```

The seed prints the admin login (default `admin@sila-strategic.com`
/ `ChangeMe123!` unless you set `ADMIN_EMAIL`/`ADMIN_PASSWORD` — see
ENVIRONMENT_VARIABLES.md). **Change that password before deploying anywhere
real.**

### 4. Run it

```bash
npm run dev
```

Open http://localhost:3000. Register an account (or sign in as the seeded
admin) to see the personalized dashboard; visit `/admin` as an admin to see
the review queue, source directory and pipeline monitor.

### 5. Run the intelligence pipeline manually

Without a live source feed, the demo dataset already includes published
stories. To exercise the real pipeline (ingest → dedupe → AI analysis →
quality gate → publish) against whatever sources are configured:

```bash
npm run pipeline:run
```

Or trigger it from the admin panel (`/admin/pipeline` → "Run pipeline
now"). With no `ANTHROPIC_API_KEY` set, this uses a clearly-labeled mock AI
provider that always routes output to admin review rather than
auto-publishing — see AI_PIPELINE.md.

### 6. Run the tests

```bash
npm test            # unit + integration tests (vitest) — needs a
                     # separate impact_intelligence_test database, see
                     # tests/README.md
npm run test:e2e     # Playwright end-to-end core journey — needs the
                     # dev server running against a seeded database
```

## Adding things

- **A real news/API source**: SOURCE_MANAGEMENT.md
- **Companies, people, government institutions to track**: admin panel
  (`/admin/companies`, `/admin/people`) or directly via Prisma/seed scripts
  for bulk loads
- **Users**: they self-register at `/register`; promote someone to admin
  from `/admin/users`
- **A Claude API key** (to move off the mock provider): set
  `ANTHROPIC_API_KEY` — see ENVIRONMENT_VARIABLES.md and AI_PIPELINE.md
- **Email delivery**: set `EMAIL_PROVIDER_API_KEY` (Resend) — see
  ENVIRONMENT_VARIABLES.md
- **Stripe billing**: set `STRIPE_SECRET_KEY`/`STRIPE_WEBHOOK_SECRET` and
  attach Stripe price IDs to `Plan` rows — see DEPLOYMENT.md
- **Market data**: no live feed is wired up (no licensed API key
  available in development) — see SOURCE_MANAGEMENT.md and ROADMAP.md

## What's real vs. what's demo

Every intelligence event, company, person, source and market figure seeded
into this build is either (a) genuine reference data (real institution and
company names used as directory entries) or (b) clearly marked
`isDemo: true` with a **"Demo data"** badge shown in the UI, and never
presented as live. See `prisma/seeds/demo-content.ts` for exactly what's
demo and why, and PROGRESS.md's "Known gaps" section for what's stubbed
versus fully wired.

## License

Proprietary — SILA Intelligence, a product of SILA for Strategic Communication & Public Affairs.

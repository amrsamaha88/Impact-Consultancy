# Impact Intelligence — Build Progress

Started: 2026-09-14
Branch: `claude/impact-intelligence-platform-ccsown`

This file is the running log/checklist for the build. Updated after every
milestone. See `IMPLEMENTATION_PLAN.md` for the architecture/design decisions
and `ROADMAP.md` for phase scope.

## Context found in repo at session start

The repo contained only text dumps of an existing Flask marketing site for
"Impact Business Consulting" (Amr Samaha, Khaled Sweilem, Haitham Gamal —
93 Messadk St, Dokki; navy/red/slate brand palette). No app code, no
package.json, no framework. Preserved as reference under `legacy-site/`
(brand colors + company facts reused for Impact Intelligence's identity).
Repo initialized fresh per instructions.

## Phase 1 checklist (this session's primary target)

- [x] Inspect repo, confirm empty/greenfield, preserve legacy content
- [x] Start local Postgres 16, create `impact_intelligence` + `_test` DBs
- [x] Scaffold Next.js 16 (App Router, Turbopack) + TypeScript + Tailwind v4
      (note: create-next-app pulled Next 16, not 15 — see below)
- [x] Prisma schema: full data model (Phase 1–3 tables, so no re-migrations
      needed later for the entities named in the spec). Prisma 7 required a
      driver-adapter runtime change (`@prisma/adapter-pg`) + `prisma.config.ts`
      — documented in ARCHITECTURE.md. Migration applied to local Postgres,
      client verified against a live query.
- [x] Auth — custom DB-backed session (not NextAuth: Next 16 is bleeding-edge
      enough that hand-rolled bcrypt + opaque-token sessions were the safer
      call — see ARCHITECTURE.md), roles USER/ADMIN, rate-limited actions,
      audit logging. Verified live end-to-end with Playwright against
      Postgres: register → session cookie → onboarding write → redirect.
- [x] Registration + persona/preferences onboarding (single-page wizard:
      persona, job title, company, country, industry, sector/country
      interests, topics, companies/people to watch)
- [x] AI provider abstraction (`lib/ai/`): AIProvider interface, Anthropic
      adapter (Sonnet 5 standard / Haiku 4.5 fast / Opus 5 deep, adaptive
      thinking, tiered effort), mock fallback provider (used when
      ANTHROPIC_API_KEY unset — always low-confidence so the pipeline's
      quality gate queues it for review, never silently trusted), AIRun
      cost/token/latency logging on every call, zod-validated JSON output
      contract. `npx tsc --noEmit` clean.
- [x] Intelligence pipeline (ingest → dedupe → classify → score → publish),
      runnable on demo sources, real Claude calls when ANTHROPIC_API_KEY set.
      Verified live against Postgres with a throwaway 2-source scenario:
      RSS/manual ingestion → NewsItem rows → title+excerpt Jaccard dedupe
      clustered 2 differently-worded articles about the same event into
      one cluster → mock AI analysis → quality gate (correctly routed to
      PENDING_REVIEW at mock's deliberately-low confidence) → published
      IntelligenceEvent with 2 EventSource rows, ImpactScore, full
      audit-logged run summary. One AI call per event cluster, not per
      article (§34 cost control).
- [x] Seed data: 11 organizations, 14 sources, 12 companies, 8 people, 9
      market rows, 12 hand-authored intelligence events (isDemo:true) across
      Egypt economy/energy/banking/investment/politics/trade/companies +
      Global→Egypt, plus 1 additional event produced by actually running 2
      raw items through the real pipeline with the mock AI provider (lands
      in PENDING_REVIEW — populates the admin review queue for real, not
      just as fixture data). Organizations/companies/sources use real
      institution names (legitimate directory data); "People & Power" uses
      fictional placeholder names so no invented statement is ever
      attached to a real named official; all event content is fabricated
      and marked isDemo. Verified against Postgres: 12 PUBLISHED + 1
      PENDING_REVIEW, correct score/opportunity/risk/market row counts.
- [ ] Dashboard shell + navigation (all sections from spec §15)
- [ ] Dashboard homepage (brief, impact scores, markets, companies, gov,
      opportunities, risks, what's next)
- [ ] Egypt / World→Egypt / Markets / Companies / People & Power /
      Government / Industries / Opportunities / Risks / Watchlist / Reports /
      Settings pages
- [ ] Ask Impact AI (RAG over intelligence_events, Claude-powered, citations)
- [ ] Admin panel (metrics, source CRUD, story review/approve, users)
- [ ] Daily email template + generation (provider abstraction; Resend
      wired, console-log fallback in dev)
- [ ] Subscription scaffolding (plans table, Stripe checkout + webhook
      stubs, DB-configurable pricing)
- [ ] Public marketing pages incl. SEO pages (/egypt-economy etc.)
- [ ] Security basics: input validation (zod), rate limiting, RBAC,
      password hashing, secure cookies, audit log writes
- [ ] Tests: unit (vitest) + e2e (playwright) for the core journey
- [ ] Docs: README, ARCHITECTURE, DATABASE, AI_PIPELINE, SOURCE_MANAGEMENT,
      DEPLOYMENT, SECURITY, ENVIRONMENT_VARIABLES, ROADMAP
- [ ] `.env.example`
- [ ] Run dev server, verify it boots, run migrations + seed, run tests

## Known gaps / what's stubbed (see ROADMAP.md for Phase 2/3)

- No live external ingestion connectors are wired to real RSS/API feeds yet
  — the pipeline architecture supports it (`lib/sources/connectors/*`) but
  ships with zero live fetchers enabled, only the demo seed. Turning on a
  real source is a config + connector-implementation task documented in
  SOURCE_MANAGEMENT.md.
- No live market data feed (no licensed API key available) — Markets page
  is built to display `market_data` rows with LIVE/DELAYED/LAST UPDATED
  and ships empty/demo until a provider key is added.
- Stripe, Resend/SES, and market-data calls are all real code paths but
  untested against live credentials (none available in this environment).
- OAuth providers: credentials auth is fully wired; OAuth (Google) is
  scaffolded behind env vars but not enabled by default (no client id/secret).

## Milestone log

- 2026-09-14: Repo inspected, Postgres provisioned, plan written. Beginning
  Phase 1 scaffold.

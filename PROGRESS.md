# Impact Intelligence — Build Progress

Started: 2026-09-14
Branch: `claude/impact-intelligence-platform-ccsown`

This file is the running log/checklist for the build. See ARCHITECTURE.md
for the design decisions and ROADMAP.md for phase scope going forward.

## Context found in repo at session start

The repo contained only text dumps of an existing Flask marketing site for
"Impact Business Consulting" (Amr Samaha, Khaled Sweilem, Haitham Gamal —
93 Messadk St, Dokki; navy/red/slate brand palette). No app code, no
package.json, no framework. Preserved as reference under `legacy-site/`
(brand colors + company facts reused for Impact Intelligence's identity).
Repo initialized fresh per instructions.

## Build checklist — all items below were implemented AND verified live
## against a real Postgres database (not just written) before being checked

- [x] Inspect repo, confirm empty/greenfield, preserve legacy content
- [x] Start local Postgres 16, create `impact_intelligence` + `_test` DBs
- [x] Scaffold Next.js 16 (App Router, Turbopack) + TypeScript + Tailwind v4
      (note: create-next-app pulled Next 16, not 15 — see ARCHITECTURE.md)
- [x] Prisma schema: full data model (Phase 1–3 tables, so no re-migrations
      needed later for the entities named in the spec). Prisma 7 required a
      driver-adapter runtime change (`@prisma/adapter-pg`) + `prisma.config.ts`
      — documented in ARCHITECTURE.md.
- [x] Auth — custom DB-backed session (not NextAuth: see ARCHITECTURE.md for
      why), roles USER/ADMIN, rate-limited actions, audit logging.
- [x] Registration + persona/preferences onboarding (single-page: persona,
      job title, company, country, industry, sector/country interests,
      topics, companies/people to watch)
- [x] AI provider abstraction (`lib/ai/`): AIProvider interface, Anthropic
      adapter (Sonnet 5 standard / Haiku 4.5 fast / Opus 5 deep, adaptive
      thinking, tiered effort), mock fallback provider (used when
      ANTHROPIC_API_KEY unset — always low-confidence so the pipeline's
      quality gate queues it for review, never silently trusted), AIRun
      cost/token/latency logging on every call, zod-validated JSON output
      contract.
- [x] Intelligence pipeline (ingest → dedupe → analyze → quality gate →
      publish → alerts), runnable on demo sources, real Claude calls when
      ANTHROPIC_API_KEY set. One AI call per event cluster, not per article
      (§34 cost control).
- [x] Seed data: 11 organizations, 14 sources, 12 companies, 8 people, 9
      market rows, 12 hand-authored intelligence events (isDemo:true) across
      Egypt economy/energy/banking/investment/politics/trade/companies +
      Global→Egypt, plus 1 additional event produced by actually running raw
      items through the real pipeline with the mock AI provider. Real
      institution/company names for organizations/companies/sources
      (legitimate directory data); fictional placeholder names for
      "People & Power" so no invented statement is ever attached to a real
      named official; all event content fabricated and marked isDemo.
- [x] Dashboard shell + navigation — every item in spec §15's nav, all
      backed by real Prisma queries (no stubs): Dashboard, Egypt,
      World→Egypt, Markets, Companies (+detail), People & Power (+detail),
      Government, Industries (+detail), Opportunities, Risks, My Watchlist,
      Ask Impact AI, Reports, Settings, plus a story detail page with the
      full §37 analysis structure and §36 source citations.
- [x] Dashboard homepage: personalized top developments, markets snapshot,
      government summary, opportunities/risks, Ask Impact AI teaser.
- [x] Ask Impact AI: RAG over published intelligence events (keyword +
      recency + personalization retrieval, no extra AI call), streaming
      answer, inline citations, persisted to AskQuery.
- [x] Admin panel: overview metrics (§48), story review queue
      (approve/reject/edit), source directory (CRUD + check-now + fetch
      log), companies/people quick-add + monitor toggle, user management
      (role/active), pipeline & AI job monitor with a manual run trigger.
- [x] Daily email: provider abstraction (Resend + console fallback), the
      full "Egypt Business Brief" HTML template (§14 structure), real
      unsubscribe links, cron-triggered send route, EmailLog + Report rows
      written on every send.
- [x] Subscription scaffolding: DB-configurable Plan table (seeded
      Free/Pro/Executive/Enterprise), Stripe checkout action + webhook
      route (unverified against a live Stripe account — see ROADMAP.md).
- [x] Watchlist + Alerts: add/remove watchlist items from company/person
      pages, keyword alert rule creation, alert matching wired into both
      the automated pipeline and admin story approval.
- [x] Public marketing site + 8 SEO pillar pages, all pulling live sample
      stories from the database.
- [x] Security hardening: production CSP, robots.txt/sitemap.xml,
      IDOR/authorization audit across every Server Action (see SECURITY.md).
- [x] Tests: 65 vitest unit/integration tests (including a DB-backed
      pipeline integration test) — all passing; Playwright e2e core journey
      (register → onboard → personalized feed → story → sources → Ask AI →
      watchlist → alert) — passing against both dev and production builds.
- [x] Docs: README, ARCHITECTURE, DATABASE, AI_PIPELINE, SOURCE_MANAGEMENT,
      DEPLOYMENT, SECURITY, ENVIRONMENT_VARIABLES, ROADMAP — all written,
      all file-path references verified to exist.
- [x] `.env.example` with every variable used in the app.
- [x] Final verification: `npm run build` (production build) succeeds with
      zero TypeScript errors across 48 routes; `npm run start` serves
      correctly; every public route returns 200; full e2e journey passes
      against the production build; zero browser console/page errors across
      dashboard, admin, and mobile-viewport checks; unit test suite green.

## Known gaps / what's stubbed (see ROADMAP.md for the full breakdown)

- No live external ingestion connectors are wired to real RSS/API feeds by
  default — the pipeline and RSS connector are real and tested, but zero
  sources are configured to auto-poll. Turning one on is a config change,
  documented in SOURCE_MANAGEMENT.md.
- No live market data feed (no licensed API key available) — `MarketData`
  rows ship `mode: DEMO`, clearly labeled, never presented as live.
- Stripe is a real, complete code path (checkout action + webhook handler)
  but untested against a live Stripe account (none available in this
  environment) — see DEPLOYMENT.md/SECURITY.md before relying on it.
- No password-reset flow (register/login/change-password-while-authenticated
  are all implemented and tested; "forgot password" is not).
- Rate limiting is in-memory/single-process — fine for one instance, needs a
  shared store before horizontal scaling (see SECURITY.md).
- A few admin screens (Organization CRUD, Company.egyptExposure structured
  editing, Stripe price-ID assignment) are Prisma-Studio/script-only rather
  than dedicated UI — same pattern as the Companies/People screens that do
  exist, just not built in this pass. See ROADMAP.md.

## Milestone log

- 2026-09-14: Repo inspected (greenfield), Postgres provisioned. Built, in
  order, and verified live at each step: Prisma schema + Prisma 7 adapter
  setup → auth (register/login/session, Playwright-verified) → AI provider
  abstraction → intelligence pipeline (dedupe/analyze/quality-gate/publish,
  DB-verified) → demo dataset (12 published events + 1 through the real
  pipeline) → marketing site + 8 SEO pages → full dashboard (14 sections) →
  Ask Impact AI (streaming, DB-verified) → admin panel (approve-flow
  DB-verified) → daily email + Stripe scaffolding (cron routes DB-verified)
  → security hardening pass → 65 unit/integration tests + e2e journey (all
  green, two real bugs found and fixed along the way — see the test-suite
  commit) → full documentation set → production build + full smoke test
  (zero errors). Committed and pushed to
  `claude/impact-intelligence-platform-ccsown` throughout.

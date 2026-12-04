# Roadmap

Phases follow spec §41. "Done" below means genuinely implemented and
tested against a real database in this build — not aspirational. See
PROGRESS.md for the build log this was derived from.

## Phase 1 — Complete architecture ✅ done

Repository, frontend, backend, database, authentication, dashboard, AI
integration, source management, news/event database, intelligence
pipeline, daily briefing, admin panel. All of it — see README.md for the
full feature list and PROGRESS.md for what was specifically verified.

## Phase 2 — done in this build (pulled forward)

The original phase split put personalization/companies/people/markets/
watchlists/alerts/opportunities/risks/Ask Impact AI in "Phase 2," but
they were cheap enough to build alongside Phase 1 (mostly: more Prisma
models + more pages following the same patterns) that all of it shipped
in this session too:

- ✅ Personalization (`lib/intelligence/feed.ts`)
- ✅ Companies, People & Power (list + detail pages, admin CRUD)
- ✅ Markets (demo data, clearly labeled; live-feed connector not wired — see below)
- ✅ Watchlists & Alerts (full create/remove UI, wired into pipeline + admin-approval)
- ✅ Opportunities & Risks (dedicated pages + cards, produced by the pipeline)
- ✅ Ask Impact AI (RAG chat over published intelligence, streaming, citations)

## Phase 3 — not started

- **Knowledge graph** — the `EventEntity` join table is a foundation
  (every event ↔ company/person/organization/country/industry link is
  already captured), but there's no graph traversal/visualization layer
  on top of it yet.
- **Advanced analytics** — trend detection over time, sector-level
  aggregate dashboards beyond the admin overview's current counts.
- **Enterprise accounts** — multi-seat organizations, shared watchlists,
  team billing. `Subscription` is currently 1:1 with `User`.
- **Advanced reports** — the "Generate my brief now" flow reuses the
  daily-brief template; a distinct custom/research report generator
  (`ReportType.RESEARCH`, `.CUSTOM` exist in the schema but aren't
  wired to a generation flow) is not built.
- **Predictive trend analysis** — beyond the per-event "what happens
  next" scenario field.
- **Advanced personalization** — the current re-rank is a bounded
  in-memory scoring pass (see ARCHITECTURE.md); a precomputed/
  materialized per-user scoring table is the natural next step once
  event volume grows past what an in-memory pass over ~100 rows handles
  comfortably.

## Near-term hardening (not phase-specific, but real gaps)

- **Live source connectors.** The pipeline and RSS connector are real
  and tested; zero sources are configured to auto-poll by default (see
  SOURCE_MANAGEMENT.md for exactly why and how to turn one on).
- **Live market data.** No licensed provider key was available in this
  build environment; `MarketData` ships `DEMO`-labeled only.
- **Password reset.** Not implemented — see SECURITY.md.
- **Stripe verification.** Written, not tested against a live account —
  see DEPLOYMENT.md and SECURITY.md.
- **Shared rate-limit store.** Currently in-memory/single-process — fine
  until horizontal scaling, see SECURITY.md.
- **Dedupe/retrieval quality.** Both use cheap keyword-overlap heuristics
  by design (cost control); an LLM tie-breaker for borderline dedupe
  scores, and an embeddings-based retrieval index for Ask Impact AI as
  event volume grows, are the natural upgrades — see AI_PIPELINE.md.
- **Ask Impact AI response caching.** Every `AskQuery` is persisted, but
  an identical repeated question still triggers a fresh AI call rather
  than being served from that history.
- **Admin screens not yet built**: Organization CRUD (currently
  Prisma-Studio/script-only), `Company.egyptExposure` structured editing
  (same), Stripe price-ID assignment per plan (same). None of these are
  hard — they're the same list/quick-add-form pattern already used for
  Companies/People — just not built in this pass.
- **Multi-step onboarding wizard.** Current onboarding is a single
  (long) page rather than a guided multi-step flow. Functionally
  complete, less polished than it could be.

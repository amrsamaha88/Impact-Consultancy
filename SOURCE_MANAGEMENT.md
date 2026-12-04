# Source Management

## The credibility model (§4, §5)

Every `Source` has:

- **`sourceType`**: `PRIMARY` (government, central banks, regulators,
  exchanges, companies, international orgs — the entity the story is
  actually about, publishing directly), `SECONDARY` (wire services,
  major press — Reuters, Bloomberg, FT, AP), `TERTIARY` (aggregators,
  commentary). The pipeline's quality gate (AI_PIPELINE.md) weights this
  directly: a lone secondary/tertiary source needs corroboration to
  auto-publish; a primary source alone is enough.
- **`kind`**: a finer-grained category (`PRESIDENCY`, `MINISTRY`,
  `CENTRAL_BANK`, `REGULATOR`, `EXCHANGE`, `COMPANY`,
  `INTERNATIONAL_ORG`, `SOVEREIGN_FUND`, `NEWS_AGENCY`, `NEWSPAPER`,
  `BROADCASTER`, `RESEARCH`, `OTHER`).
- **`credibilityScore`** (0–100) and **`priority`** (lower = checked/
  weighted first) — both admin-editable, both currently informational
  (surfaced in the admin sources list) rather than driving automated
  ranking logic; wiring them into dedupe/quality-gate weighting is a
  natural Phase 2 refinement.
- **`ingestMethod`**: `MANUAL` (no automated fetch — an admin enters
  items, or it's a demo/reference-only directory entry), `RSS` (fetched
  via `lib/sources/connectors/rss-connector.ts`), `API` (no generic
  connector ships yet — every provider's shape differs, see below),
  `LICENSED_FEED` (a placeholder for a paid news API this build has no
  key for).

## What's seeded, and why nothing auto-fetches by default

`prisma/seeds/demo-content.ts` seeds 14 real institutions/outlets as
`Source` rows (Central Bank of Egypt, Ministry of Finance, GAFI, Suez
Canal Authority, IMF, Reuters, Bloomberg, Al-Ahram, Enterprise, etc.) —
legitimate directory data. **All of them ship with `ingestMethod:
MANUAL`**, so none are auto-polled. This is deliberate, not a shortcut:

- Live-polling real outlets from this build environment would need
  actual API/licensing agreements this environment doesn't have, and
  scraping full articles would violate §4's explicit "do not scrape
  copyrighted content" / "short factual excerpts only" rules.
- It keeps the seeded dataset's demo `IntelligenceEvent` rows
  unambiguous: they're hand-authored, marked `isDemo: true`, and never
  claim to have been "checked" against a URL that was never actually
  fetched (§43).

The RSS connector itself is real and tested in isolation — turning on a
live source is a **config change, not a code change**:

## Turning on a real RSS source

1. In the admin panel (`/admin/sources/new` or edit an existing source),
   set **Ingestion method** to `RSS` and fill in the **RSS feed URL**.
   Set **Active**.
2. Run the pipeline (`/admin/pipeline` → "Run pipeline now", or wait for
   the `daily-pipeline` cron). `lib/pipeline/ingest.ts` will call
   `RssConnector.fetch()`, store each item as a `NewsItem`
   (`status: RAW`, with only the RSS feed's own short excerpt — never
   the full article body), and log the attempt to `SourceFetchLog`
   (visible on the source's admin detail page and `/admin/pipeline`).
3. From there it flows through the normal pipeline (dedupe → analyze →
   quality gate → publish) like any other source.

Only enable feeds you're actually licensed/permitted to ingest.

## Adding an API-based source

There's no generic API connector because every provider's request/auth
shape differs. To add one:

1. Implement `SourceConnector` (`lib/sources/connectors/types.ts` —
   just a `fetch(source): Promise<RawFetchedItem[]>`) in a new file
   under `lib/sources/connectors/`.
2. Register it in `getConnectorFor()`
   (`lib/sources/connectors/index.ts`) for `ingestMethod: "API"` (or add
   a more specific `IngestMethod` enum value in `schema.prisma` if you
   need to distinguish multiple API providers).
3. Store the provider's API key as an environment variable (never in the
   database) — see ENVIRONMENT_VARIABLES.md for the `NEWS_API_KEY` /
   `MARKET_DATA_API_KEY` placeholders already reserved for this.

## Adding institutions, companies and people

- **Government institutions** (§6, §7): `/admin` doesn't yet have a
  dedicated Organizations CRUD screen (Companies and People do — see
  below); add/edit `Organization` rows via `prisma/seeds/reference.ts`
  for bulk/startup data, or directly via Prisma Studio (`npm run
  db:studio`) for one-offs. Never hardcode a ministry list in
  application code — `Organization` is a normal admin-editable table by
  design.
- **Companies** (§8): `/admin/companies` — quick-add form + monitor
  toggle. `egyptExposure` (operations/investments/partnerships/
  suppliers/customers/competitors) is currently only editable via
  Prisma Studio or a script; a full edit form is a good next increment.
- **People** (§9): `/admin/people` — quick-add form + monitor toggle.
  Only add real people with **publicly available professional
  information** (title, organization) — see the note in
  `prisma/seeds/demo-content.ts` about why the seeded demo dataset uses
  fictional placeholder names instead of real officials: we don't want a
  demo dataset ever putting an invented statement in a real named
  individual's mouth. That constraint doesn't apply to real production
  data entered deliberately by an admin from verified public sources.

## Market data (§20)

No licensed market-data API key is available in this build environment,
so `MarketData` rows ship as `mode: DEMO`, clearly labeled in the UI
(never `LIVE`/`DELAYED` unless a real feed is actually wired up). To
connect a real provider: add its API key to `MARKET_DATA_API_KEY`,
implement a small poller (mirroring the `SourceConnector` pattern) that
upserts `MarketData` rows by `symbol`, and switch `mode` to `LIVE` or
`DELAYED` per what the provider's license actually allows. See
ROADMAP.md.

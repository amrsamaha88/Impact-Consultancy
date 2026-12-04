# Database

PostgreSQL, managed through Prisma migrations. Full source of truth is
`prisma/schema.prisma` — this doc is a map of it, not a duplicate.

## Migration workflow

```bash
# after editing schema.prisma, create + apply a migration in dev
npx prisma migrate dev --name describe_the_change

# apply existing migrations to another environment (staging/prod/CI) —
# never creates new migrations, safe to run in a deploy pipeline
npx prisma migrate deploy

# regenerate the Prisma Client after a schema change (migrate dev does
# this automatically; useful standalone after a `git pull`)
npx prisma generate
```

Prisma 7 reads the connection string from `prisma.config.ts`
(`process.env.DATABASE_URL`), not from `schema.prisma` — see
ARCHITECTURE.md.

## Entity groups

### Identity & personalization
`User` / `Session` / `UserProfile` / `UserPreference` /
`UserIndustryInterest` / `UserCountryInterest` / `UserTopicInterest`

Split into `User` (auth-relevant: email, password hash, role, active
flag) and `UserProfile` (everything else: name, job title, persona,
company, country, industry) — spec's `users`/`user_profiles` split.
Interests are separate join tables per dimension (industry/country/topic)
rather than one generic tag table, so each can carry its own weight and
be queried/indexed directly. `WatchlistItem` (below) is the *stronger*
signal — "monitor and alert me" — versus these interest tables, which
feed feed-ranking only (see `lib/intelligence/feed.ts`).

### Reference data
`Country` (with a `Region` enum matching spec §6's source-coverage
regions), `Industry` (self-referencing `parentId` for sub-industries,
e.g. Energy → LNG/LPG/Oil & Gas/Renewables/Electricity), `Organization`
(government bodies, central banks, regulators, international orgs —
admin-editable, never a hardcoded ministry list per spec §7), `Plan`
(subscription tiers, DB-configurable pricing per spec §29).

### Sources & ingestion
`Source` → `SourceFetchLog` (one row per ingestion attempt — powers the
admin "ingestion status / failed sources" view) → `NewsItem` (one raw
fetched item, `status: RAW → LINKED/DUPLICATE/REJECTED`).

`source_events` from the spec's table list is `SourceFetchLog` here — an
ingestion-run audit log per source, distinct from the raw items
themselves (`NewsItem` = spec's `news_items`). See SOURCE_MANAGEMENT.md
for the credibility/priority model.

### Intelligence events (the core content unit)
`IntelligenceEvent` — headline plus every §37 analysis block
(whatHappened, whyItMatters, egyptImpact, businessImpact, whoShouldCare,
opportunityNote, riskNote, whatHappensNext, bottomLine) as plain text
columns, `status` (`PENDING_REVIEW`/`PUBLISHED`/`REJECTED`/`ARCHIVED`),
and a handful of **denormalized boolean/scalar fields**
(`isEgyptRelated`, `isGovernmentRelated`, `isMarketRelated`,
`datelineCountryId`, `primaryIndustryId`, `relevantPersonas[]`) that
exist purely so the main feed pages (`/dashboard/egypt`,
`/dashboard/world`, `/dashboard/markets`, `/dashboard/government`) can
filter with a single indexed `WHERE`, instead of joining through
`EventEntity` on every page load. Deliberate tradeoff, documented here so
it doesn't look like an oversight: the general many-to-many relationship
to companies/people/organizations/countries/industries still exists via
`EventEntity` for detail pages ("show me every story mentioning Company
X") and admin tooling.

- `EventSource` — join to `Source` (+ optionally the originating
  `NewsItem`), one row per corroborating source. This is what makes "20
  sources → 1 event" (spec §35) real: multiple `EventSource` rows,
  `IntelligenceEvent.sourceCount`/`primarySourceCount` denormalized for
  fast card rendering.
- `EventEntity` — polymorphic-by-convention join (a `kind` discriminator
  plus nullable `companyId`/`personId`/`organizationId`/`countryId`/
  `industryId`, exactly one populated per row) to every entity type an
  event can concern.
- `ImpactScore` — 1:1 with `IntelligenceEvent`, kept as its own table
  (rather than columns on the event) so scoring can be versioned/re-run
  independently of the editorial content, per spec's separate
  `impact_scores` table.
- `Opportunity` / `Risk` — always attached to the `IntelligenceEvent`
  that produced them (so they inherit its sources for citation), with
  their own `OpportunityCountry`/`OpportunityIndustry`/
  `OpportunityCompany`/`RiskIndustry`/`RiskCompany` join tables.

### Companies & people
`Company` — Egypt exposure is a single `Json?` column
(`{operations, investments, partnerships, suppliers, customers,
competitors}` — each an array of strings) rather than six near-duplicate
text columns; still queryable, and simpler to extend. `Person` — deliberately
lean (name/position/org/company/country); "recent statements/decisions"
(spec §9) are *derived* by querying `EventEntity` for that person rather
than duplicated as stored text, so they're never stale.

### Markets
`MarketData` — one row per symbol, always the **latest** snapshot
(`mode: LIVE | DELAYED | DEMO`, `asOf`, `sourceName`). A full tick/history
table is a Phase 3 addition once a licensed feed is connected — see
ROADMAP.md; this build ships `DEMO` rows only, clearly labeled, never
presented as live.

### Watchlists & alerts
`WatchlistItem` (what a user is explicitly monitoring — company/person/
industry/country) and `AlertRule` → `AlertDelivery` (what should notify
them, and the fired instances). Alert matching runs in
`lib/pipeline/alerts.ts`, called both from the automated pipeline
(`lib/pipeline/run.ts`, on every auto-publish) and from admin approval
(`lib/actions/admin-stories.ts`, on manual publish) — one evaluation
function, two triggers.

### Reports, email, billing
`Report` (a generated/archived daily-brief snapshot — the same HTML
that's emailed), `EmailSubscription` (per-user cadence + unsubscribe
token), `EmailLog` (send attempts, success/failure), `Plan` /
`Subscription` (billing state, synced from Stripe webhooks).

### AI cost tracking & audit
`AIRun` — one row per model call, every call, whether it's the pipeline's
per-event analysis or an Ask Impact AI question: kind, provider, model,
token counts, estimated cost, latency, success/failure. This is what
powers the admin panel's cost/usage view and is the concrete
implementation of spec §34's "track requests, tokens, cost, latency,
failures." `AuditLog` — a generic `(userId?, actorLabel?, action,
targetType?, targetId?, metadata Json?)` row written on every
security-relevant or state-changing action (auth events, admin actions,
watchlist/alert changes, billing) — see SECURITY.md.

## Indexes

Every foreign key used in a hot-path filter has an explicit `@@index` —
`IntelligenceEvent.status`/`.eventDate`/`.isEgyptRelated`/
`.isGovernmentRelated`/`.isMarketRelated`, `EventEntity` on every entity
FK, `Source.sourceType`/`.isActive`, `NewsItem.status`/`.rawHash`,
`AIRun.kind`/`.status`/`.startedAt`, `AuditLog.userId`/`.action`/
`.createdAt`, `WatchlistItem.userId`, `AlertRule.userId`/`.isActive`. See
`schema.prisma` for the authoritative list.

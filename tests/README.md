# Tests

## Unit / integration tests (Vitest)

```bash
npm test              # run once
npm run test:watch    # watch mode
```

Runs against a dedicated `impact_intelligence_test` Postgres database
(never the dev database — see `vitest.config.ts`). Before the first run,
apply migrations to it:

```bash
DATABASE_URL="postgresql://impact_app:impact_dev_pw@localhost:5432/impact_intelligence_test" \
  npx prisma migrate deploy
```

Most tests are pure functions (dedupe, quality gate, scoring, validation,
rate limiting) and never touch the database. A few (`pipeline.integration.test.ts`)
exercise the real pipeline end-to-end against Postgres using the mock AI
provider, and clean up every row they create.

## End-to-end tests (Playwright)

```bash
npm run test:e2e
```

Requires the dev server running (`npm run dev`) against a seeded database.
Covers the core journey: register → onboarding → dashboard → story detail
→ Ask Impact AI → watchlist.

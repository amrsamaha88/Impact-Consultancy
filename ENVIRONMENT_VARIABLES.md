# Environment Variables

Copy `.env.example` to `.env` and fill in real values. Never commit
`.env` — it's gitignored.

| Variable | Required | Default if unset | Used by | What it does |
|---|---|---|---|---|
| `DATABASE_URL` | **Yes** | — (throws on first DB access) | `src/lib/db.ts`, `prisma.config.ts` | Postgres connection string. Prisma 7 reads it via `prisma.config.ts` for the CLI and via `src/lib/db.ts`'s `@prisma/adapter-pg` at runtime — see ARCHITECTURE.md. |
| `NEXT_PUBLIC_APP_URL` | Recommended | `http://localhost:3000` | root layout metadata, email templates/unsubscribe links, Stripe checkout redirect URLs, sitemap/robots | The app's own public URL. **Public** (client-visible) — never put a secret here. |
| `ANTHROPIC_API_KEY` | No | mock provider used | `src/lib/ai/index.ts` | Claude API key. Without it, the intelligence pipeline and Ask Impact AI run on a clearly-labeled mock provider — see AI_PIPELINE.md. |
| `ADMIN_EMAIL` | No | `admin@impact-intelligence.local` | `prisma/seeds/admin-user.ts` | Email for the seeded admin account. Set this to a real address before deploying. |
| `ADMIN_PASSWORD` | No | `ChangeMe123!` | `prisma/seeds/admin-user.ts` | Password for the seeded admin account. **Set this to a strong, unique value before deploying** — the default is a placeholder, not a secret. |
| `EMAIL_PROVIDER_API_KEY` | No | console-log fallback | `src/lib/email/index.ts` | Resend API key. Without it, "sent" emails are logged to the server console instead (`EmailLog` still records the attempt). |
| `EMAIL_FROM_ADDRESS` | No | a placeholder `@impact-intelligence.example` address | `src/lib/email/index.ts` | The "From" address for outgoing email. Must be a domain verified with your email provider in production. |
| `STRIPE_SECRET_KEY` | No | checkout disabled with a friendly error | `src/lib/stripe/client.ts` | Stripe secret key (test or live). |
| `STRIPE_WEBHOOK_SECRET` | No | webhook route returns 500 | `src/app/api/stripe/webhook/route.ts` | Signing secret for verifying Stripe webhook payloads. |
| `MARKET_DATA_API_KEY` | No | Markets page shows `DEMO`-labeled data | (reserved — no connector ships yet) | For a future licensed market-data feed integration — see SOURCE_MANAGEMENT.md. |
| `NEWS_API_KEY` | No | (reserved — no connector ships yet) | (reserved) | For a future licensed news API connector — see SOURCE_MANAGEMENT.md. |
| `CRON_SECRET` | Recommended | cron routes refuse all requests | `src/lib/cron.ts`, `/api/cron/*` | Bearer token your scheduler sends to authorize `/api/cron/daily-pipeline` and `/api/cron/daily-email`. Routes fail closed (401) if this is unset — they never run un-authorized. |

## Test-only variables

Not in `.env` — used by `npm test`:

| Variable | Default | Purpose |
|---|---|---|
| `TEST_DATABASE_URL` | `postgresql://impact_app:impact_dev_pw@localhost:5432/impact_intelligence_test` | Overrides the database vitest runs against (`vitest.config.ts`). Always a separate database from your dev `DATABASE_URL`. |

## Notes

- Every variable above is read **server-side only**, except
  `NEXT_PUBLIC_APP_URL` which is genuinely meant to be public. Grep
  `NEXT_PUBLIC` in `src/` any time you add a new env var to confirm it
  hasn't accidentally become client-visible.
- Variables with "No" in Required all have a documented, safe fallback —
  the app is fully runnable and demoable with only `DATABASE_URL` set.

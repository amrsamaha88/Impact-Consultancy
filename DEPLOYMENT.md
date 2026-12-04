# Deployment

## Target platform

Built and tested against Vercel-style deployment (Next.js 16, Turbopack)
but has no Vercel-specific dependency — any Node.js 22+ host that can run
`next build && next start` and reach a PostgreSQL database works. Health
check: `GET /api/health`.

## 1. Provision Postgres

Any managed Postgres works (Vercel Postgres/Neon, RDS, Supabase, etc).
Set `DATABASE_URL` to its connection string.

## 2. Apply migrations and seed reference data

Run once against the production database, then on every deploy that
changes `prisma/schema.prisma`:

```bash
npx prisma migrate deploy
```

Seed reference data (countries/industries/plans) and an admin account —
**set `ADMIN_EMAIL`/`ADMIN_PASSWORD` to real values first**, or the
default dev password ships:

```bash
ADMIN_EMAIL="you@yourcompany.com" ADMIN_PASSWORD="a-strong-password" npm run db:seed
```

The seed script is idempotent (upserts reference data, skips the admin
user if one already exists with that email) — safe to re-run. Skip the
demo-content portion in a real production deployment by not running
`prisma/seeds/demo-content.ts`'s call from `prisma/seed.ts` if you don't
want the illustrative demo dataset live (or leave it — every row it
creates is `isDemo: true` and badge-labeled in the UI regardless).

## 3. Environment variables

See ENVIRONMENT_VARIABLES.md for the full list. Minimum to boot:
`DATABASE_URL`, `NEXT_PUBLIC_APP_URL`. Everything else degrades
gracefully (mock AI, console email logging, disabled Stripe checkout) —
see each doc for what "gracefully" means for that integration.

## 4. Scheduling (cron)

Two routes need to run on a schedule, both gated on
`Authorization: Bearer $CRON_SECRET` (set `CRON_SECRET` to a real random
value — routes refuse to run if it's unset):

| Route | Suggested schedule | What it does |
|---|---|---|
| `GET /api/cron/daily-pipeline` | hourly (or your source cadence) | ingest → dedupe → analyze → publish |
| `GET /api/cron/daily-email` | once daily, e.g. 05:00 local | sends the brief to every subscribed active user |

On Vercel, add a `vercel.json`:

```json
{
  "crons": [
    { "path": "/api/cron/daily-pipeline", "schedule": "0 * * * *" },
    { "path": "/api/cron/daily-email", "schedule": "0 5 * * *" }
  ]
}
```

Vercel Cron doesn't let you set custom headers, so front it with a
platform-appropriate auth mechanism, or use an external scheduler
(GitHub Actions, a cron-capable worker) that can send the
`Authorization` header directly — e.g. a GitHub Actions workflow on a
`schedule` trigger running
`curl -H "Authorization: Bearer $CRON_SECRET" https://yourapp.com/api/cron/daily-pipeline`.

## 5. Stripe (optional)

1. Create Products/Prices in Stripe for each paid `Plan` (`PRO`,
   `EXECUTIVE`) — monthly and annual.
2. Set `Plan.stripePriceIdMonthly`/`stripePriceIdAnnual` for each (via
   Prisma Studio or a script — no admin UI for this yet, see
   ROADMAP.md).
3. Set `STRIPE_SECRET_KEY`.
4. Add a webhook endpoint in the Stripe dashboard pointing at
   `https://yourapp.com/api/stripe/webhook`, subscribed to at least
   `checkout.session.completed`, `customer.subscription.updated`,
   `customer.subscription.deleted`, `invoice.payment_failed`. Set
   `STRIPE_WEBHOOK_SECRET` to the signing secret it gives you.

**This integration is unverified against a live Stripe account** in this
build (no test-mode keys were available) — the code follows the standard
Stripe Node SDK pattern, but confirm the checkout → webhook → 
`Subscription` row flow against a real Stripe test account before
launching. See SECURITY.md.

## 6. Email

Set `EMAIL_PROVIDER_API_KEY` to a Resend API key and `EMAIL_FROM_ADDRESS`
to a verified sending address. Without it, emails are logged to the
server console instead of sent (`ConsoleEmailProvider`) — useful for
staging, not for production.

## 7. Embedding into the existing company website

Two supported approaches (spec §26):

**A. Reverse-proxy path** (`yoursite.com/intelligence`) — put this app
behind your existing site's reverse proxy/CDN at the `/intelligence`
path prefix. Works transparently since the app has no hardcoded
absolute-root assumptions beyond `NEXT_PUBLIC_APP_URL` (used only for
absolute links in emails/sitemaps — set it to the full public URL
including the path prefix your proxy uses).

**B. Subdomain + iframe** (`intelligence.yoursite.com`, framed from
`yoursite.com`) — this is why `next.config.ts` never sets
`X-Frame-Options` and the CSP never sets `frame-ancestors` by default.
Once you know the exact parent origin, tighten the CSP in
`next.config.ts`:

```ts
"frame-ancestors 'self' https://yoursite.com",
```

and add it to the `CSP` array. Leaving `frame-ancestors` unset is
permissive (any site could iframe the app) — only acceptable as a
temporary default; set it before a real launch. See SECURITY.md.

## 8. Post-deploy checklist

- [ ] `GET /api/health` returns `{"ok": true, "database": "connected"}`
- [ ] Admin login works with the real `ADMIN_EMAIL`/`ADMIN_PASSWORD` you set
- [ ] `npm run pipeline:run` (or the admin "Run pipeline now" button)
      completes without error against whatever sources you've enabled
- [ ] Cron routes reject requests without the correct `CRON_SECRET`
      (`curl` them without the header — expect 401)
- [ ] If Stripe is enabled: a test-mode checkout completes and the
      resulting `Subscription` row shows `status: ACTIVE`
- [ ] If email is enabled: `/dashboard/reports` → "Generate my brief
      now" produces a real `EmailLog` row with `provider: resend`

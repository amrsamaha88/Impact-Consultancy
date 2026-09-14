import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms governing use of Impact Intelligence.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="font-display text-3xl font-semibold text-text-primary">Terms of Service</h1>
      <p className="mt-2 text-sm text-text-muted">Last updated: {new Date().getFullYear()}</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-text-secondary">
        <section>
          <h2 className="text-lg font-semibold text-text-primary">1. The service</h2>
          <p className="mt-2">
            Impact Intelligence is an AI-assisted business, economic and political intelligence
            platform focused on Egypt. It surfaces publicly available information, AI-generated
            analysis, and editorial commentary. It is a research and awareness tool, not
            investment, legal or tax advice.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-text-primary">2. Not investment advice</h2>
          <p className="mt-2">
            Opportunity and risk assessments, impact scores, and &quot;what happens next&quot; scenarios are
            AI-assisted analysis, clearly labeled as such, and are never guarantees of future
            events or investment outcomes. Always do your own due diligence before making business
            or investment decisions.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-text-primary">3. Accounts</h2>
          <p className="mt-2">
            You&apos;re responsible for keeping your login credentials confidential and for activity
            under your account. Notify us immediately of any unauthorized use.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-text-primary">4. Subscriptions & billing</h2>
          <p className="mt-2">
            Paid plans renew automatically until canceled. You can upgrade, downgrade or cancel at
            any time from Settings; changes take effect per the timing shown at checkout. Prices
            are subject to change with notice.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-text-primary">5. Acceptable use</h2>
          <p className="mt-2">
            Don&apos;t scrape, resell, or redistribute the platform&apos;s content or attempt to circumvent
            rate limits, authentication, or subscription tiers.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-text-primary">6. Source attribution</h2>
          <p className="mt-2">
            We attribute every material fact to its original source and link to it wherever
            possible. We do not reproduce full copyrighted articles — only short factual excerpts
            where permitted.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-text-primary">7. Changes</h2>
          <p className="mt-2">
            We may update these terms from time to time. Material changes will be communicated by
            email or in-app notice.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-text-primary">8. Contact</h2>
          <p className="mt-2">
            Impact Intelligence, a product of Impact Business Consulting. 93 Messadk St, Dokki,
            Giza, Egypt. Email: info@theimpactengage.com
          </p>
        </section>
      </div>
    </div>
  );
}

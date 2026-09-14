import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How SILA Intelligence collects, uses and protects your data.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="font-display text-3xl font-semibold text-text-primary">Privacy Policy</h1>
      <p className="mt-2 text-sm text-text-muted">Last updated: {new Date().getFullYear()}</p>

      <div className="prose-content mt-8 space-y-6 text-sm leading-relaxed text-text-secondary">
        <section>
          <h2 className="text-lg font-semibold text-text-primary">1. What we collect</h2>
          <p className="mt-2">
            When you register, we collect your name, email address, and the profile information
            you choose to provide (job title, company, country, industry, sectors and countries of
            interest, companies/people/topics you want to monitor). We store your password as a
            salted, hashed value — we never store or can retrieve your plain-text password.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-text-primary">2. How we use it</h2>
          <p className="mt-2">
            We use your profile to personalize your intelligence feed, dashboard and daily email
            brief, to operate Ask Impact AI, to manage your subscription and billing, and to send
            you alerts you&apos;ve explicitly configured. We do not sell your personal data.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-text-primary">3. Minimal data by design</h2>
          <p className="mt-2">
            We collect the minimum needed to run the product. Session data is stored server-side as
            a hashed token — never a document containing your credentials. Audit logs record
            security-relevant actions (login, registration, admin actions) for a limited retention
            period.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-text-primary">4. Cookies</h2>
          <p className="mt-2">
            We use one essential, httpOnly session cookie to keep you signed in. We do not use
            third-party advertising or tracking cookies. You can manage cookie behavior in your
            browser settings, though disabling the session cookie will sign you out.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-text-primary">5. Email preferences</h2>
          <p className="mt-2">
            Every daily brief and alert email includes an unsubscribe link. You can also manage
            your email preferences at any time from Settings inside the app.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-text-primary">6. Third-party processors</h2>
          <p className="mt-2">
            We use infrastructure and service providers (database hosting, email delivery, payment
            processing, and Anthropic&apos;s Claude API for AI analysis) strictly to operate the
            product. Content you send to Ask Impact AI is processed to generate your answer and is
            not used to train third-party models beyond each provider&apos;s standard API terms.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-text-primary">7. Your rights</h2>
          <p className="mt-2">
            You can access, correct or delete your account data, and export your preferences, from
            Settings, or by contacting us. You can close your account at any time.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-text-primary">8. Contact</h2>
          <p className="mt-2">
            SILA Intelligence, a product of SILA for Strategic Communication &amp; Public Affairs.
            93 Messadek St, Al Doki, El Giza, Egypt. Email: info@sila-strategic.com
          </p>
        </section>
      </div>
    </div>
  );
}

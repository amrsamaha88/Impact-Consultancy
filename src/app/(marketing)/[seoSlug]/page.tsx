import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { SEO_PAGES, getSeoPage } from "@/lib/marketing/seo-pages";
import { StoryCard } from "@/components/intelligence/story-card";
import { toStoryCard } from "@/lib/intelligence/story-card";
import { ButtonLink } from "@/components/ui/button";
import { Check } from "lucide-react";

export function generateStaticParams() {
  return SEO_PAGES.map((p) => ({ seoSlug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ seoSlug: string }>;
}): Promise<Metadata> {
  const { seoSlug } = await params;
  const page = getSeoPage(seoSlug);
  if (!page) return {};
  return {
    title: page.metaTitle,
    description: page.metaDescription,
    alternates: { canonical: `/${page.slug}` },
    openGraph: { title: page.metaTitle, description: page.metaDescription },
  };
}

export default async function SeoPillarPage({
  params,
}: {
  params: Promise<{ seoSlug: string }>;
}) {
  const { seoSlug } = await params;
  const page = getSeoPage(seoSlug);
  if (!page) notFound();

  const stories = await prisma.intelligenceEvent.findMany({
    where: {
      status: "PUBLISHED",
      ...(page.marketRelatedOnly ? { isMarketRelated: true } : {}),
      ...(page.industrySlugs?.length
        ? { primaryIndustry: { slug: { in: page.industrySlugs } } }
        : {}),
    },
    include: { impactScore: true, primaryIndustry: true },
    orderBy: { eventDate: "desc" },
    take: 4,
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: page.metaTitle,
    description: page.metaDescription,
    url: `https://impact-intelligence.example.com/${page.slug}`,
  };

  return (
    <div>
      {/* eslint-disable-next-line react/no-danger */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="bg-ink-950 text-text-inverse">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
          <p className="text-sm font-semibold tracking-wide text-gold-400 uppercase">
            {page.eyebrow}
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">{page.heading}</h1>
          <p className="mt-4 max-w-2xl text-text-inverse-muted">{page.intro}</p>
          <div className="mt-7 flex gap-3">
            <ButtonLink href="/register">Get Your Daily Brief</ButtonLink>
            <ButtonLink href="/pricing" variant="outline-invert">
              See pricing
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="bg-paper-raised">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
          <ul className="grid gap-3 sm:grid-cols-2">
            {page.bullets.map((b) => (
              <li key={b} className="flex items-start gap-2 text-sm text-text-secondary">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-opp-600" />
                {b}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
          <h2 className="font-display text-xl font-semibold text-text-primary">
            Sample intelligence
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Illustrative demo content — sign in for the full personalized feed with sources.
          </p>
          {stories.length > 0 ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {stories.map((e) => (
                <StoryCard key={e.id} story={toStoryCard(e)} href="/register" />
              ))}
            </div>
          ) : (
            <p className="mt-6 rounded-lg border border-dashed border-border p-6 text-center text-sm text-text-muted">
              No sample stories in this category yet — the live platform covers this topic
              continuously once source ingestion is configured. See ROADMAP.md.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

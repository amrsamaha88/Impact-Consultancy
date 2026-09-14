import type { PrismaClient } from "@prisma/client";

// Reference data required for the app to function at all: countries,
// industries and subscription plans. None of this is "demo content" in
// the §43 sense (it is not presented as intelligence) — it's the
// taxonomy the platform runs on, and is admin-editable afterward.

export const COUNTRIES: Array<{ code: string; name: string; region: string }> = [
  { code: "EG", name: "Egypt", region: "EGYPT" },
  { code: "SA", name: "Saudi Arabia", region: "GCC" },
  { code: "AE", name: "United Arab Emirates", region: "GCC" },
  { code: "QA", name: "Qatar", region: "GCC" },
  { code: "KW", name: "Kuwait", region: "GCC" },
  { code: "BH", name: "Bahrain", region: "GCC" },
  { code: "OM", name: "Oman", region: "GCC" },
  { code: "LY", name: "Libya", region: "AFRICA" },
  { code: "SD", name: "Sudan", region: "AFRICA" },
  { code: "ET", name: "Ethiopia", region: "AFRICA" },
  { code: "NG", name: "Nigeria", region: "AFRICA" },
  { code: "ZA", name: "South Africa", region: "AFRICA" },
  { code: "MA", name: "Morocco", region: "AFRICA" },
  { code: "DZ", name: "Algeria", region: "AFRICA" },
  { code: "TN", name: "Tunisia", region: "AFRICA" },
  { code: "KE", name: "Kenya", region: "AFRICA" },
  { code: "GB", name: "United Kingdom", region: "EUROPE" },
  { code: "DE", name: "Germany", region: "EUROPE" },
  { code: "FR", name: "France", region: "EUROPE" },
  { code: "IT", name: "Italy", region: "EUROPE" },
  { code: "GR", name: "Greece", region: "EUROPE" },
  { code: "CY", name: "Cyprus", region: "EUROPE" },
  { code: "US", name: "United States", region: "UNITED_STATES" },
  { code: "CA", name: "Canada", region: "CANADA" },
  { code: "BR", name: "Brazil", region: "LATIN_AMERICA" },
  { code: "CN", name: "China", region: "CHINA" },
  { code: "IN", name: "India", region: "INDIA" },
  { code: "JP", name: "Japan", region: "ASIA" },
  { code: "KR", name: "South Korea", region: "ASIA" },
  { code: "SG", name: "Singapore", region: "ASIA" },
  { code: "TR", name: "Türkiye", region: "ASIA" },
  { code: "RU", name: "Russia", region: "RUSSIA_CIS" },
  { code: "XX", name: "Global / International", region: "INTERNATIONAL_ORG" },
];

export const INDUSTRIES: Array<{
  slug: string;
  name: string;
  parentSlug?: string;
}> = [
  { slug: "energy", name: "Energy" },
  { slug: "oil-gas", name: "Oil & Gas", parentSlug: "energy" },
  { slug: "lng", name: "LNG", parentSlug: "energy" },
  { slug: "lpg", name: "LPG", parentSlug: "energy" },
  { slug: "renewable-energy", name: "Renewable Energy", parentSlug: "energy" },
  { slug: "electricity", name: "Electricity", parentSlug: "energy" },
  { slug: "water", name: "Water" },
  { slug: "banking", name: "Banking" },
  { slug: "insurance", name: "Insurance" },
  { slug: "financial-markets", name: "Financial Markets" },
  { slug: "real-estate", name: "Real Estate" },
  { slug: "construction", name: "Construction" },
  { slug: "infrastructure", name: "Infrastructure" },
  { slug: "manufacturing", name: "Manufacturing" },
  { slug: "automotive", name: "Automotive" },
  { slug: "telecommunications", name: "Telecommunications" },
  { slug: "technology", name: "Technology" },
  { slug: "artificial-intelligence", name: "Artificial Intelligence", parentSlug: "technology" },
  { slug: "healthcare", name: "Healthcare" },
  { slug: "pharmaceuticals", name: "Pharmaceuticals", parentSlug: "healthcare" },
  { slug: "agriculture", name: "Agriculture" },
  { slug: "food", name: "Food" },
  { slug: "retail", name: "Retail" },
  { slug: "tourism", name: "Tourism & Hospitality" },
  { slug: "aviation", name: "Aviation" },
  { slug: "shipping-logistics", name: "Shipping & Logistics" },
  { slug: "ports-suez-canal", name: "Ports & Suez Canal" },
  { slug: "mining", name: "Mining" },
  { slug: "defense", name: "Defense Industry" },
  { slug: "government-policy", name: "Government & Public Policy" },
  { slug: "sovereign-investment", name: "Sovereign Wealth & Investment" },
];

/// SILA Intelligence is free for every account, with full enterprise-grade
/// access — there is no metered or gated tier. PRO/EXECUTIVE/ENTERPRISE are
/// kept as inactive rows (isActive: false, set below in seedReferenceData)
/// so the Plan/Subscription/Stripe schema and checkout code stay intact and
/// dormant rather than deleted, in case a paid tier is reintroduced later.
export const PLANS: Array<{
  code: "FREE" | "PRO" | "EXECUTIVE" | "ENTERPRISE";
  name: string;
  description: string;
  priceMonthlyUsd: number | null;
  priceAnnualUsd: number | null;
  features: string[];
  sortOrder: number;
  isActive: boolean;
}> = [
  {
    code: "FREE",
    name: "Free",
    description: "Full enterprise-grade Egypt intelligence — free for every account, no limits.",
    priceMonthlyUsd: 0,
    priceAnnualUsd: 0,
    features: [
      "Daily Egypt Business Brief email",
      "Full personalized intelligence feed, unfiltered",
      "Ask Impact AI, unlimited questions",
      "Unlimited watchlist & alerts",
      "Opportunities & risk radar",
      "Custom research reports",
      "Priority critical alerts",
      "Companies, people & government-institution tracking",
    ],
    sortOrder: 0,
    isActive: true,
  },
  {
    code: "PRO",
    name: "Pro",
    description: "Full personalized feed, Ask Impact AI and alerts for individual professionals.",
    priceMonthlyUsd: 49,
    priceAnnualUsd: 490,
    features: [
      "Full personalized intelligence feed",
      "Ask Impact AI (100 questions/month)",
      "Unlimited watchlist & alerts",
      "Opportunities & risk radar",
    ],
    sortOrder: 1,
    isActive: false,
  },
  {
    code: "EXECUTIVE",
    name: "Executive",
    description: "For CEOs, CFOs, investors and bankers who need depth and speed.",
    priceMonthlyUsd: 149,
    priceAnnualUsd: 1490,
    features: [
      "Everything in Pro",
      "Priority critical alerts",
      "Custom research reports",
      "Ask Impact AI (unlimited)",
    ],
    sortOrder: 2,
    isActive: false,
  },
  {
    code: "ENTERPRISE",
    name: "Enterprise",
    description: "Team seats, custom integrations and dedicated support.",
    priceMonthlyUsd: null,
    priceAnnualUsd: null,
    features: [
      "Everything in Executive",
      "Multi-seat team accounts",
      "API access",
      "Dedicated account manager",
    ],
    sortOrder: 3,
    isActive: false,
  },
];

export async function seedReferenceData(prisma: PrismaClient) {
  for (const c of COUNTRIES) {
    await prisma.country.upsert({
      where: { code: c.code },
      create: { code: c.code, name: c.name, region: c.region as never },
      update: { name: c.name, region: c.region as never },
    });
  }

  for (const i of INDUSTRIES.filter((x) => !x.parentSlug)) {
    await prisma.industry.upsert({
      where: { slug: i.slug },
      create: { slug: i.slug, name: i.name },
      update: { name: i.name },
    });
  }
  for (const i of INDUSTRIES.filter((x) => x.parentSlug)) {
    const parent = await prisma.industry.findUnique({ where: { slug: i.parentSlug! } });
    await prisma.industry.upsert({
      where: { slug: i.slug },
      create: { slug: i.slug, name: i.name, parentId: parent?.id },
      update: { name: i.name, parentId: parent?.id },
    });
  }

  for (const p of PLANS) {
    await prisma.plan.upsert({
      where: { code: p.code },
      create: {
        code: p.code,
        name: p.name,
        description: p.description,
        priceMonthlyUsd: p.priceMonthlyUsd,
        priceAnnualUsd: p.priceAnnualUsd,
        features: p.features,
        sortOrder: p.sortOrder,
        isActive: p.isActive,
      },
      update: {
        name: p.name,
        description: p.description,
        priceMonthlyUsd: p.priceMonthlyUsd,
        priceAnnualUsd: p.priceAnnualUsd,
        features: p.features,
        sortOrder: p.sortOrder,
        isActive: p.isActive,
      },
    });
  }

  console.log(
    `Reference data: ${COUNTRIES.length} countries, ${INDUSTRIES.length} industries, ${PLANS.length} plans.`
  );
}

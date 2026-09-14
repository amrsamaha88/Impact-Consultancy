export interface SeoPageDef {
  slug: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  heading: string;
  intro: string;
  bullets: string[];
  /// Industry slugs whose events populate the "sample intelligence"
  /// section on this page. Leave empty for a general/unfiltered pull.
  industrySlugs?: string[];
  marketRelatedOnly?: boolean;
}

export const SEO_PAGES: SeoPageDef[] = [
  {
    slug: "egypt-business-intelligence",
    metaTitle: "Egypt Business Intelligence",
    metaDescription:
      "AI-powered business, economic and political intelligence focused on Egypt — what happened, why it matters, and what's coming next.",
    eyebrow: "Egypt Business Intelligence",
    heading: "Business intelligence built around Egypt, not bolted onto a global feed",
    intro:
      "Most business intelligence platforms treat Egypt as a paragraph inside a regional report. Impact Intelligence starts from the opposite direction: every story is analyzed for what it specifically means for Egypt — its economy, its government, its companies and its currency — before anything else.",
    bullets: [
      "One merged, source-attributed story per event — never duplicate headlines from 20 outlets",
      "An Egypt Impact Score (0-10) on every major development",
      "Personalized to your role, sectors and countries from day one",
      "Ask Impact AI answers questions using the platform's own evidence base, with citations",
    ],
  },
  {
    slug: "egypt-economy",
    metaTitle: "Egypt Economy Intelligence",
    metaDescription:
      "Track Egypt's economy — monetary policy, inflation, fiscal reform, IMF program milestones and what they mean for business.",
    eyebrow: "Egypt Economy",
    heading: "Egypt's economy, tracked the way a CFO actually needs it",
    intro:
      "Central Bank of Egypt rate decisions, IMF program reviews, fuel-subsidy reform, fiscal targets — Impact Intelligence tracks Egypt's macro story continuously and translates every development into what it means for financing costs, the currency and your balance sheet.",
    bullets: [
      "CBE monetary policy decisions with plain-English impact analysis",
      "IMF program milestones and what they signal for investor sentiment",
      "Fiscal and subsidy-reform tracking tied to the automatic pricing mechanism",
      "Currency and inflation context for financial planning",
    ],
    industrySlugs: ["banking", "government-policy", "financial-markets"],
  },
  {
    slug: "egypt-markets",
    metaTitle: "Egypt Markets Intelligence",
    metaDescription:
      "EGX, the Egyptian pound, and the global market moves that affect Egypt — with clearly labeled live/delayed/demo data.",
    eyebrow: "Egypt Markets",
    heading: "Markets intelligence that connects the dots back to Egypt",
    intro:
      "A Fed rate signal, an OPEC+ decision, a Gulf sovereign fund's next move — global market events rarely stay global. Impact Intelligence tracks EGX, the pound and the commodities and rates that matter, and explains the Egypt angle on global market moves specifically.",
    bullets: [
      "EGX indices, USD/EGP and other FX pairs, and key commodities in one place",
      "Every data point labeled LIVE, DELAYED or DEMO — never fabricated prices",
      "Global market moves translated into an Egypt-specific read",
      "Market-moving government and corporate disclosures, source-attributed",
    ],
    marketRelatedOnly: true,
  },
  {
    slug: "egypt-companies",
    metaTitle: "Egypt Companies Intelligence",
    metaDescription:
      "A living intelligence database on Egyptian and multinational companies with material Egypt exposure.",
    eyebrow: "Egypt Companies",
    heading: "Company intelligence, not just company profiles",
    intro:
      "Impact Intelligence tracks Egyptian listed companies and the multinationals with real Egypt operations, investments and partnerships — and connects every relevant news development straight to the company record, so you see exposure, not just a static factsheet.",
    bullets: [
      "EGX-listed companies and major multinationals with Egypt exposure",
      "Every event linked to the companies it actually affects",
      "Risk and opportunity levels per company, refreshed as new intelligence arrives",
      "Track any company on your watchlist and get alerted on new developments",
    ],
  },
  {
    slug: "egypt-investment",
    metaTitle: "Egypt Investment Intelligence",
    metaDescription:
      "FDI, GAFI licensing reform, GCC capital flows and the opportunities shaping investment into Egypt.",
    eyebrow: "Egypt Investment",
    heading: "See investment opportunities in Egypt before they're consensus",
    intro:
      "New licensing reform, sovereign fund capital flows, privatization and infrastructure tenders — Impact Intelligence's opportunities engine flags potential investment angles as they emerge, with the evidence, the urgency, and honest caveats about what's still unconfirmed.",
    bullets: [
      "An opportunities feed sourced from government decisions, FDI signals and market gaps",
      "Every opportunity hedged and evidence-linked — never presented as guaranteed",
      "GAFI, free-zone and licensing-reform tracking for market-entry planning",
      "GCC and international capital-flow signals specific to Egypt",
    ],
    industrySlugs: ["sovereign-investment", "infrastructure"],
  },
  {
    slug: "egypt-energy",
    metaTitle: "Egypt Energy Intelligence",
    metaDescription:
      "Oil, gas, LNG, electricity and renewables in Egypt — production, exports, pricing reform and investment.",
    eyebrow: "Egypt Energy",
    heading: "Energy intelligence across oil, gas, LNG, power and renewables",
    intro:
      "Egypt's energy story moves fast — LNG export capacity, renewable buildouts, fuel-pricing reform, and its position between being a gas importer and exporter. Impact Intelligence tracks the full energy value chain and what it means for industrial users, investors and the state budget.",
    bullets: [
      "LNG, oil & gas, electricity and renewable-energy coverage in one feed",
      "Fuel-pricing mechanism tracking tied to Egypt's subsidy-reform program",
      "Egypt exposure for major energy companies operating in-country",
      "Opportunity and risk scoring specific to energy-intensive business",
    ],
    industrySlugs: ["energy", "oil-gas", "lng", "lpg", "renewable-energy", "electricity"],
  },
  {
    slug: "egypt-healthcare",
    metaTitle: "Egypt Healthcare Intelligence",
    metaDescription:
      "Healthcare and pharmaceuticals in Egypt — regulation, investment and market developments.",
    eyebrow: "Egypt Healthcare",
    heading: "Healthcare and pharma intelligence for Egypt's growing market",
    intro:
      "From universal health insurance rollout to pharmaceutical manufacturing investment, Egypt's healthcare sector is in active transformation. Impact Intelligence tracks the regulatory and investment signals that matter to healthcare operators, investors and multinational pharma.",
    bullets: [
      "Regulatory tracking for healthcare and pharmaceutical policy",
      "Investment and market-entry signals for healthcare operators",
      "Company-level exposure for multinational and local pharma players",
      "Alerts on major healthcare-policy announcements",
    ],
    industrySlugs: ["healthcare", "pharmaceuticals"],
  },
  {
    slug: "egypt-real-estate",
    metaTitle: "Egypt Real Estate Intelligence",
    metaDescription:
      "Egypt real estate and construction — New Administrative Capital, major developments and financing conditions.",
    eyebrow: "Egypt Real Estate",
    heading: "Real estate and construction intelligence, from financing to megaprojects",
    intro:
      "Egypt's real estate sector spans the New Administrative Capital buildout, coastal development and a competitive listed-developer landscape — all sensitive to financing costs. Impact Intelligence tracks major project announcements alongside the monetary-policy backdrop that shapes developer economics.",
    bullets: [
      "Major development announcements from listed and private developers",
      "Financing-cost context from CBE policy tied directly to real-estate impact",
      "Construction and building-materials sector read-through",
      "Company-level tracking for listed developers and contractors",
    ],
    industrySlugs: ["real-estate", "construction"],
  },
];

export function getSeoPage(slug: string): SeoPageDef | undefined {
  return SEO_PAGES.find((p) => p.slug === slug);
}

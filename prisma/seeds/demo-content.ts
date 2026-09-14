import type { PrismaClient } from "@prisma/client";
import { runPipeline } from "../../src/lib/pipeline/run";

/// Demo intelligence content for the first-version UI (§47). Everything
/// created here is marked isDemo:true and shows a "Demo data" badge in
/// the UI — never presented as live intelligence (§43).
///
/// What's real vs. fabricated, deliberately:
/// - Organizations, companies and news sources use REAL institution/
///   company/outlet names — that's legitimate, low-risk reference data
///   (a directory fact, not a claim about a specific event).
/// - "People & Power" uses FICTIONAL placeholder names even though the
///   titles/organizations are real roles — we don't want a demo dataset
///   putting invented statements or decisions in a real named official's
///   mouth. In production this table holds real public officials
///   sourced from verified public records (see SOURCE_MANAGEMENT.md).
/// - Every intelligence "story" below is entirely fabricated for the
///   prototype. Government actions are attributed to the INSTITUTION
///   ("the Ministry of Finance announced..."), never to a specific real
///   named person, for the same reason. Source URLs point at
///   example.org/demo/... placeholders, never a real outlet's domain,
///   so nobody mistakes one for a real, fetchable article.

export async function seedDemoContent(prisma: PrismaClient) {
  const countries = await prisma.country.findMany();
  const countryByCode = new Map(countries.map((c) => [c.code, c.id]));
  const industries = await prisma.industry.findMany();
  const industryBySlug = new Map(industries.map((i) => [i.slug, i.id]));
  const egyptId = countryByCode.get("EG")!;

  // ---------------------------------------------------------------------
  // Organizations (§6, §7) — real institutions
  // ---------------------------------------------------------------------
  const orgDefs = [
    { slug: "egyptian-cabinet", name: "Egyptian Cabinet", kind: "GOVERNMENT", countryCode: "EG" },
    { slug: "ministry-of-finance-eg", name: "Ministry of Finance (Egypt)", kind: "MINISTRY", countryCode: "EG" },
    { slug: "ministry-of-petroleum-eg", name: "Ministry of Petroleum and Mineral Resources (Egypt)", kind: "MINISTRY", countryCode: "EG" },
    { slug: "ministry-of-electricity-eg", name: "Ministry of Electricity and Renewable Energy (Egypt)", kind: "MINISTRY", countryCode: "EG" },
    { slug: "central-bank-of-egypt", name: "Central Bank of Egypt", kind: "CENTRAL_BANK", countryCode: "EG" },
    { slug: "egx", name: "Egyptian Exchange (EGX)", kind: "EXCHANGE", countryCode: "EG" },
    { slug: "fra-egypt", name: "Financial Regulatory Authority (FRA)", kind: "REGULATOR", countryCode: "EG" },
    { slug: "gafi", name: "General Authority for Investment and Free Zones (GAFI)", kind: "GOVERNMENT", countryCode: "EG" },
    { slug: "suez-canal-authority", name: "Suez Canal Authority", kind: "GOVERNMENT", countryCode: "EG" },
    { slug: "imf", name: "International Monetary Fund", kind: "INTERNATIONAL_ORG", countryCode: "XX" },
    { slug: "world-bank", name: "World Bank", kind: "INTERNATIONAL_ORG", countryCode: "XX" },
  ] as const;

  const orgIdBySlug = new Map<string, string>();
  for (const o of orgDefs) {
    const row = await prisma.organization.upsert({
      where: { slug: o.slug },
      create: {
        slug: o.slug,
        name: o.name,
        kind: o.kind,
        countryId: countryByCode.get(o.countryCode),
      },
      update: { name: o.name, kind: o.kind },
    });
    orgIdBySlug.set(o.slug, row.id);
  }

  // ---------------------------------------------------------------------
  // Sources (§4, §5) — real institutions/outlets, manual ingestion
  // ---------------------------------------------------------------------
  const sourceDefs = [
    { name: "Egyptian Cabinet — Media Center", sourceType: "PRIMARY", kind: "GOVERNMENT", url: "https://www.cabinet.gov.eg", orgSlug: "egyptian-cabinet", credibility: 92 },
    { name: "Ministry of Finance (Egypt)", sourceType: "PRIMARY", kind: "MINISTRY", url: "https://mof.gov.eg", orgSlug: "ministry-of-finance-eg", credibility: 95 },
    { name: "Central Bank of Egypt — Press Releases", sourceType: "PRIMARY", kind: "CENTRAL_BANK", url: "https://www.cbe.org.eg", orgSlug: "central-bank-of-egypt", credibility: 97 },
    { name: "Egyptian Exchange (EGX) — Disclosures", sourceType: "PRIMARY", kind: "EXCHANGE", url: "https://www.egx.com.eg", orgSlug: "egx", credibility: 93 },
    { name: "GAFI — Official Announcements", sourceType: "PRIMARY", kind: "GOVERNMENT", url: "https://www.gafi.gov.eg", orgSlug: "gafi", credibility: 90 },
    { name: "Suez Canal Authority", sourceType: "PRIMARY", kind: "GOVERNMENT", url: "https://www.suezcanal.gov.eg", orgSlug: "suez-canal-authority", credibility: 94 },
    { name: "IMF Press Center", sourceType: "PRIMARY", kind: "INTERNATIONAL_ORG", url: "https://www.imf.org", orgSlug: "imf", credibility: 96 },
    { name: "World Bank Egypt", sourceType: "PRIMARY", kind: "INTERNATIONAL_ORG", url: "https://www.worldbank.org", orgSlug: "world-bank", credibility: 96 },
    { name: "Reuters", sourceType: "SECONDARY", kind: "NEWS_AGENCY", url: "https://www.reuters.com", credibility: 88 },
    { name: "Bloomberg", sourceType: "SECONDARY", kind: "NEWS_AGENCY", url: "https://www.bloomberg.com", credibility: 88 },
    { name: "Al-Ahram", sourceType: "SECONDARY", kind: "NEWSPAPER", url: "https://gate.ahram.org.eg", credibility: 78 },
    { name: "Enterprise (Egypt business news)", sourceType: "SECONDARY", kind: "NEWSPAPER", url: "https://enterprise.press", credibility: 82 },
    { name: "Daily News Egypt", sourceType: "SECONDARY", kind: "NEWSPAPER", url: "https://dailynewsegypt.com", credibility: 75 },
    { name: "Zawya", sourceType: "TERTIARY", kind: "OTHER", url: "https://www.zawya.com", credibility: 65 },
  ] as const;

  for (const s of sourceDefs) {
    const existing = await prisma.source.findFirst({ where: { name: s.name } });
    const data = {
      sourceType: s.sourceType,
      kind: s.kind,
      url: s.url,
      credibilityScore: s.credibility,
      organizationId: "orgSlug" in s ? orgIdBySlug.get(s.orgSlug) : undefined,
      countryId: egyptId,
      ingestMethod: "MANUAL" as const,
      isActive: true,
      notes: "Demo source directory entry — not actively polled in this build. See SOURCE_MANAGEMENT.md.",
    };
    if (existing) {
      await prisma.source.update({ where: { id: existing.id }, data });
    } else {
      await prisma.source.create({ data: { name: s.name, ...data } });
    }
  }

  // ---------------------------------------------------------------------
  // Companies (§8) — real companies with Egypt exposure
  // ---------------------------------------------------------------------
  const companyDefs = [
    { slug: "cib-egypt", name: "Commercial International Bank (CIB)", ticker: "COMI.CA", industry: "banking", market: "EGX" },
    { slug: "telecom-egypt", name: "Telecom Egypt", ticker: "ETEL.CA", industry: "telecommunications", market: "EGX" },
    { slug: "efg-hermes", name: "EFG Hermes", ticker: "HRHO.CA", industry: "financial-markets", market: "EGX" },
    { slug: "elsewedy-electric", name: "Elsewedy Electric", ticker: "SWDY.CA", industry: "electricity", market: "EGX" },
    { slug: "tmg-holding", name: "Talaat Moustafa Group (TMG Holding)", ticker: "TMGH.CA", industry: "real-estate", market: "EGX" },
    { slug: "orascom-construction", name: "Orascom Construction", ticker: "ORAS.CA", industry: "construction", market: "EGX / Nasdaq Dubai" },
    { slug: "eastern-company", name: "Eastern Company", ticker: "EAST.CA", industry: "manufacturing", market: "EGX" },
    { slug: "abou-kir-fertilizers", name: "Abou Kir Fertilizers & Chemical Industries", ticker: "ABUK.CA", industry: "agriculture", market: "EGX" },
    { slug: "shell-egypt", name: "Shell Egypt", ticker: null, industry: "oil-gas", market: "Private (Shell plc subsidiary)" },
    { slug: "exxonmobil", name: "ExxonMobil", ticker: "XOM", industry: "oil-gas", market: "NYSE" },
    { slug: "maersk", name: "A.P. Moller - Maersk", ticker: "MAERSK-B.CO", industry: "shipping-logistics", market: "Nasdaq Copenhagen" },
    { slug: "siemens-energy", name: "Siemens Energy", ticker: "ENR.DE", industry: "electricity", market: "Deutsche Börse" },
  ] as const;

  const companyIdBySlug = new Map<string, string>();
  for (const c of companyDefs) {
    const row = await prisma.company.upsert({
      where: { slug: c.slug },
      create: {
        slug: c.slug,
        name: c.name,
        ticker: c.ticker ?? undefined,
        industryId: industryBySlug.get(c.industry),
        countryId: c.market.includes("EGX") || c.slug === "shell-egypt" ? egyptId : undefined,
        market: c.market,
        isMonitored: true,
        isDemo: true,
      },
      update: { name: c.name, market: c.market, isDemo: true },
    });
    companyIdBySlug.set(c.slug, row.id);
  }

  // ---------------------------------------------------------------------
  // People & Power (§9) — fictional placeholder names, real-style roles
  // ---------------------------------------------------------------------
  const peopleDefs = [
    { slug: "person-cbe-governor", name: "Laila Farouk (demo)", position: "Governor", orgSlug: "central-bank-of-egypt" },
    { slug: "person-mof-minister", name: "Karim El-Nabulsi (demo)", position: "Minister of Finance", orgSlug: "ministry-of-finance-eg" },
    { slug: "person-petroleum-minister", name: "Youssef Abdel Hamid (demo)", position: "Minister of Petroleum and Mineral Resources", orgSlug: "ministry-of-petroleum-eg" },
    { slug: "person-gafi-chair", name: "Nour El-Sherbini (demo)", position: "Chairperson", orgSlug: "gafi" },
    { slug: "person-egx-ceo", name: "Tarek Mostafa (demo)", position: "Chief Executive Officer", orgSlug: "egx" },
    { slug: "person-cib-ceo", name: "Amina Rashad (demo)", position: "Chief Executive Officer", companySlug: "cib-egypt" },
    { slug: "person-tmg-chair", name: "Hassan El-Din (demo)", position: "Chairman", companySlug: "tmg-holding" },
    { slug: "person-imf-egypt-lead", name: "Sofia Marchetti (demo)", position: "IMF Mission Chief for Egypt", orgSlug: "imf" },
  ] as const;

  const personIdBySlug = new Map<string, string>();
  for (const p of peopleDefs) {
    const row = await prisma.person.upsert({
      where: { slug: p.slug },
      create: {
        slug: p.slug,
        name: p.name,
        position: p.position,
        organizationId: "orgSlug" in p ? orgIdBySlug.get(p.orgSlug) : undefined,
        companyId: "companySlug" in p ? companyIdBySlug.get(p.companySlug) : undefined,
        countryId: egyptId,
        isMonitored: true,
        isDemo: true,
      },
      update: { name: p.name, position: p.position, isDemo: true },
    });
    personIdBySlug.set(p.slug, row.id);
  }

  // ---------------------------------------------------------------------
  // Market data (§20) — clearly labeled DEMO, not live prices
  // ---------------------------------------------------------------------
  const marketDefs = [
    { symbol: "EGX30", label: "EGX 30 Index", category: "INDEX", value: 31842.15, changePct: 0.64, unit: "pts" },
    { symbol: "USDEGP", label: "USD/EGP", category: "FX", value: 48.92, changePct: -0.12, unit: "EGP" },
    { symbol: "EUREGP", label: "EUR/EGP", category: "FX", value: 53.41, changePct: -0.08, unit: "EGP" },
    { symbol: "GBPEGP", label: "GBP/EGP", category: "FX", value: 62.05, changePct: 0.05, unit: "EGP" },
    { symbol: "BRENT", label: "Brent Crude", category: "COMMODITY", value: 74.3, changePct: 1.2, unit: "USD/bbl" },
    { symbol: "WTI", label: "WTI Crude", category: "COMMODITY", value: 70.8, changePct: 1.1, unit: "USD/bbl" },
    { symbol: "GOLD", label: "Gold", category: "COMMODITY", value: 2648.5, changePct: 0.3, unit: "USD/oz" },
    { symbol: "CBE_OVERNIGHT", label: "CBE Overnight Rate", category: "RATE", value: 27.25, changePct: 0, unit: "%" },
    { symbol: "US10Y", label: "US 10-Year Treasury Yield", category: "BOND", value: 4.18, changePct: -0.02, unit: "%" },
  ] as const;

  for (const m of marketDefs) {
    await prisma.marketData.upsert({
      where: { symbol: m.symbol },
      create: {
        symbol: m.symbol,
        label: m.label,
        category: m.category,
        value: m.value,
        changePct: m.changePct,
        unit: m.unit,
        mode: "DEMO",
        sourceName: "Demo data — not a live feed",
        asOf: new Date(),
      },
      update: { value: m.value, changePct: m.changePct, asOf: new Date() },
    });
  }

  // ---------------------------------------------------------------------
  // Intelligence events (§10, §37-39, §47) — fully fabricated demo stories
  // ---------------------------------------------------------------------
  type DemoEvent = {
    slug: string;
    headline: string;
    dek: string;
    whatHappened: string;
    whyItMatters: string;
    egyptImpact: string;
    businessImpact: string;
    whoShouldCare: string;
    opportunityNote?: string;
    riskNote?: string;
    whatHappensNext?: string | null;
    bottomLine: string;
    daysAgo: number;
    isEgyptRelated: boolean;
    isGovernmentRelated: boolean;
    isMarketRelated: boolean;
    datelineCountryCode: string;
    industrySlug: string | null;
    personas: string[];
    scores: {
      egyptImpactScore: number; economicImpact: number; politicalImpact: number;
      investmentImpact: number; businessImpact: number; marketImpact: number;
      shortTermRelevance: number; longTermRelevance: number; opportunityScore: number;
      riskScore: number; confidence: number;
    };
    sources: Array<{ sourceName: string; path: string }>;
    companies?: string[];
    people?: string[];
    organizations?: string[];
    opportunity?: {
      title: string; whyNow: string; beneficiaries: string; partners: string | null;
      risks: string; urgency: string; confidence: number; countryCodes: string[];
    };
    risk?: {
      title: string; category: string; level: string; probability: number | null;
      potentialImpact: string; whyItMatters: string; whatToMonitorNext: string;
      companies?: string[];
    };
  };

  const events: DemoEvent[] = [
    {
      slug: "cbe-holds-overnight-rate-27-25",
      headline: "Central Bank of Egypt holds overnight rate at 27.25%",
      dek: "The Monetary Policy Committee kept rates unchanged, citing easing but still-elevated inflation.",
      whatHappened: "The Central Bank of Egypt's Monetary Policy Committee held the overnight deposit rate at 27.25% at its latest meeting, in line with market expectations, after inflation eased for a third straight month.",
      whyItMatters: "This signals the CBE wants more evidence inflation is durably contained before cutting — borrowing costs stay high for longer than some businesses had hoped.",
      egyptImpact: "Continued high rates keep pressure on companies carrying EGP-denominated debt, while supporting the currency and attracting carry-trade inflows into Egyptian treasury bills.",
      businessImpact: "Real estate developers and leveraged industrials face another quarter of expensive financing; banks continue to benefit from wide net interest margins.",
      whoShouldCare: "CFOs managing EGP debt, banks, fixed-income investors, real estate developers.",
      opportunityNote: "High EGP T-bill yields remain attractive for foreign portfolio investors seeking carry, provided currency stability holds.",
      riskNote: "Businesses reliant on bank financing face continued margin pressure if rates stay elevated through 2027.",
      whatHappensNext: "A rate cut is a plausible scenario at the next meeting if the disinflation trend holds for another quarter — not yet confirmed.",
      bottomLine: "Bottom line: borrowing stays expensive for longer, which keeps pressuring leveraged companies while keeping EGP assets attractive to yield-seeking investors.",
      daysAgo: 1,
      isEgyptRelated: true, isGovernmentRelated: true, isMarketRelated: true,
      datelineCountryCode: "EG", industrySlug: "banking",
      personas: ["CFO", "INVESTOR", "BANKER", "CEO"],
      scores: { egyptImpactScore: 8, economicImpact: 9, politicalImpact: 3, investmentImpact: 7, businessImpact: 7, marketImpact: 8, shortTermRelevance: 9, longTermRelevance: 6, opportunityScore: 5, riskScore: 5, confidence: 88 },
      sources: [
        { sourceName: "Central Bank of Egypt — Press Releases", path: "mpc-statement" },
        { sourceName: "Reuters", path: "egypt-cbe-holds-rate" },
        { sourceName: "Enterprise (Egypt business news)", path: "cbe-rate-decision" },
      ],
      organizations: ["central-bank-of-egypt"],
      companies: ["cib-egypt"],
    },
    {
      slug: "egypt-lng-export-agreement-expansion",
      headline: "Egypt signs framework to expand LNG export capacity",
      dek: "A new agreement aims to unlock idle liquefaction capacity as domestic gas output recovers.",
      whatHappened: "The Ministry of Petroleum and Mineral Resources announced a framework agreement with international partners to restart underused liquefaction capacity at Egypt's LNG export terminals, tied to rising domestic gas production.",
      whyItMatters: "Egypt has swung between being a gas importer and exporter in recent years; restarting LNG export capacity would restore a valuable foreign-currency earner.",
      egyptImpact: "More LNG exports would boost foreign currency inflows and industrial gas availability, easing pressure that led to factory gas curtailments in past years.",
      businessImpact: "Positive for upstream operators and EPC contractors; industrial gas users should watch for improved domestic supply reliability.",
      whoShouldCare: "Energy company executives, industrial manufacturers, investors in Egyptian energy infrastructure.",
      opportunityNote: "Potential opportunity for EPC and maintenance contractors as terminal capacity comes back online, and for gas-intensive manufacturers eyeing more reliable domestic supply.",
      whatHappensNext: "A final investment decision on specific terminal upgrades could follow within two quarters — this is a potential scenario, not yet confirmed.",
      bottomLine: "Bottom line: if this holds, Egypt edges back toward being a net LNG exporter, which is good for the currency and for gas-hungry industry at home.",
      daysAgo: 3,
      isEgyptRelated: true, isGovernmentRelated: true, isMarketRelated: false,
      datelineCountryCode: "EG", industrySlug: "lng",
      personas: ["CEO", "INVESTOR", "ENTREPRENEUR", "GOVERNMENT_OFFICIAL"],
      scores: { egyptImpactScore: 8, economicImpact: 8, politicalImpact: 5, investmentImpact: 8, businessImpact: 7, marketImpact: 3, shortTermRelevance: 6, longTermRelevance: 9, opportunityScore: 8, riskScore: 3, confidence: 74 },
      sources: [
        { sourceName: "Egyptian Cabinet — Media Center", path: "lng-framework-agreement" },
        { sourceName: "Bloomberg", path: "egypt-lng-export-capacity" },
      ],
      organizations: ["ministry-of-petroleum-eg"],
      companies: ["shell-egypt", "exxonmobil"],
      opportunity: {
        title: "LNG terminal restart creates EPC and maintenance demand",
        whyNow: "Idle liquefaction capacity plus rising domestic gas output creates a window to restart exports within 12-18 months.",
        beneficiaries: "Egyptian EPC contractors, gas infrastructure maintenance firms, port services companies at Idku and Damietta.",
        partners: "International LNG majors and engineering firms with Egypt track records.",
        risks: "Domestic gas demand growth could compete with export ambitions if production growth disappoints.",
        urgency: "MEDIUM",
        confidence: 68,
        countryCodes: ["EG"],
      },
    },
    {
      slug: "suez-canal-revenue-recovery",
      headline: "Suez Canal revenue recovers as shipping traffic normalizes",
      dek: "Transit volumes are climbing back toward pre-disruption levels after a period of Red Sea rerouting.",
      whatHappened: "The Suez Canal Authority reported a further month-on-month increase in vessel transits and toll revenue, as more container lines resume Red Sea routing.",
      whyItMatters: "Canal revenue is one of Egypt's largest foreign-currency earners, and the prior rerouting around Africa had materially dented it.",
      egyptImpact: "A sustained recovery would ease foreign-currency pressure and support the balance of payments.",
      businessImpact: "Positive for Egyptian port services, bunkering and logistics providers tied to canal traffic.",
      whoShouldCare: "Shipping and logistics executives, macro investors tracking Egypt's external accounts.",
      whatHappensNext: "A full return to pre-disruption volumes is a plausible scenario if regional shipping-lane security keeps improving — not guaranteed.",
      bottomLine: "Bottom line: this is a genuine tailwind for Egypt's foreign-currency position if the recovery holds through the next few months.",
      daysAgo: 5,
      isEgyptRelated: true, isGovernmentRelated: true, isMarketRelated: false,
      datelineCountryCode: "EG", industrySlug: "ports-suez-canal",
      personas: ["INVESTOR", "CEO", "BANKER"],
      scores: { egyptImpactScore: 7, economicImpact: 8, politicalImpact: 4, investmentImpact: 6, businessImpact: 6, marketImpact: 4, shortTermRelevance: 7, longTermRelevance: 6, opportunityScore: 5, riskScore: 4, confidence: 81 },
      sources: [
        { sourceName: "Suez Canal Authority", path: "monthly-traffic-report" },
        { sourceName: "Reuters", path: "suez-canal-revenue-recovery" },
      ],
      organizations: ["suez-canal-authority"],
      companies: ["maersk"],
    },
    {
      slug: "gafi-streamlines-investor-licensing",
      headline: "GAFI cuts investor licensing time to 72 hours for priority sectors",
      dek: "The investment authority says a new one-stop-shop process now covers manufacturing and logistics projects.",
      whatHappened: "The General Authority for Investment and Free Zones (GAFI) announced that new company registration and licensing for manufacturing and logistics projects can now be completed within 72 hours through its one-stop-shop platform.",
      whyItMatters: "Slow licensing has historically been a top complaint from foreign investors evaluating Egypt versus regional alternatives.",
      egyptImpact: "Faster licensing could meaningfully improve Egypt's ease-of-doing-business positioning and unlock stalled FDI decisions.",
      businessImpact: "Manufacturers and logistics operators planning Egypt entry get a faster path to market.",
      whoShouldCare: "Foreign investors, entrepreneurs, consultants advising on market entry.",
      opportunityNote: "Potential opportunity for manufacturers evaluating a North Africa production base, given faster setup and Egypt's trade-agreement access.",
      whatHappensNext: "GAFI has signaled it may extend the fast-track to additional sectors later this year — a potential scenario, not yet confirmed.",
      bottomLine: "Bottom line: this removes a real friction point for new manufacturing investment, though the test will be whether 72 hours holds up in practice.",
      daysAgo: 7,
      isEgyptRelated: true, isGovernmentRelated: true, isMarketRelated: false,
      datelineCountryCode: "EG", industrySlug: "manufacturing",
      personas: ["ENTREPRENEUR", "INVESTOR", "CONSULTANT", "CORPORATE_EXECUTIVE"],
      scores: { egyptImpactScore: 6, economicImpact: 6, politicalImpact: 3, investmentImpact: 7, businessImpact: 6, marketImpact: 2, shortTermRelevance: 6, longTermRelevance: 7, opportunityScore: 7, riskScore: 2, confidence: 70 },
      sources: [
        { sourceName: "GAFI — Official Announcements", path: "licensing-72-hours" },
        { sourceName: "Daily News Egypt", path: "gafi-fast-track-licensing" },
      ],
      organizations: ["gafi"],
      opportunity: {
        title: "Faster licensing opens a window for manufacturing entrants",
        whyNow: "72-hour licensing plus existing trade-agreement access (EU, COMESA, African Continental Free Trade Area) makes Egypt more competitive versus regional alternatives right now.",
        beneficiaries: "Foreign manufacturers evaluating North Africa production bases, Egyptian industrial-zone developers.",
        partners: "Free-zone operators, local JV partners with manufacturing experience.",
        risks: "Execution risk — whether the 72-hour promise holds up in practice beyond initial pilot cases.",
        urgency: "MEDIUM",
        confidence: 60,
        countryCodes: ["EG"],
      },
    },
    {
      slug: "egx-listed-bank-egp-bond-issuance",
      headline: "CIB prices EGP 5 billion corporate bond at tightest spread this year",
      dek: "Strong demand for the issuance signals continued investor appetite for top-tier Egyptian bank credit.",
      whatHappened: "Commercial International Bank (CIB) priced an EGP 5 billion senior unsecured bond, with the offering more than twice oversubscribed and pricing at the tightest spread of any EGP corporate issuance so far this year.",
      whyItMatters: "Strong demand for bank paper suggests local institutional investors have ample EGP liquidity and confidence in top-tier credit, even with policy rates still elevated.",
      egyptImpact: "A healthy domestic bond market gives large companies an alternative to bank loans, supporting corporate financing outside the banking sector.",
      businessImpact: "Positive signal for other large-cap issuers considering EGP debt issuance in the coming months.",
      whoShouldCare: "CFOs at large Egyptian corporates, fixed-income investors, other banks.",
      whatHappensNext: "Other large-cap issuers could follow with similar EGP bond offerings if conditions hold — a potential scenario.",
      bottomLine: "Bottom line: this is a healthy read on local credit markets, and other large corporates may look to follow CIB's lead.",
      daysAgo: 2,
      isEgyptRelated: true, isGovernmentRelated: false, isMarketRelated: true,
      datelineCountryCode: "EG", industrySlug: "banking",
      personas: ["CFO", "BANKER", "INVESTOR"],
      scores: { egyptImpactScore: 5, economicImpact: 6, politicalImpact: 1, investmentImpact: 6, businessImpact: 5, marketImpact: 7, shortTermRelevance: 6, longTermRelevance: 4, opportunityScore: 4, riskScore: 2, confidence: 83 },
      sources: [
        { sourceName: "Egyptian Exchange (EGX) — Disclosures", path: "cib-bond-pricing" },
        { sourceName: "Zawya", path: "cib-egp-bond-oversubscribed" },
      ],
      companies: ["cib-egypt"],
    },
    {
      slug: "imf-egypt-review-mission",
      headline: "IMF mission arrives in Cairo for program review",
      dek: "The visit will assess progress on fiscal consolidation and structural reform commitments.",
      whatHappened: "An IMF mission team arrived in Cairo to conduct a scheduled review under Egypt's existing program, assessing progress on fiscal targets, state-asset divestment and subsidy reform.",
      whyItMatters: "Review outcomes affect the timing of the next disbursement and shape investor confidence in Egypt's reform trajectory.",
      egyptImpact: "A positive review would support continued access to IMF financing and likely reassure bond and currency markets; a critical review could raise financing-cost pressure.",
      businessImpact: "Businesses exposed to subsidy reform (fuel, electricity-intensive industry) should watch for policy signals coming out of the review.",
      whoShouldCare: "Investors, bankers, energy-intensive manufacturers, government affairs teams.",
      whatHappensNext: "A staff-level agreement typically follows within a few weeks of the mission's conclusion if talks go well — not yet confirmed either way.",
      bottomLine: "Bottom line: this review is a near-term catalyst worth watching — the outcome will move sentiment on Egyptian bonds and the currency.",
      daysAgo: 4,
      isEgyptRelated: true, isGovernmentRelated: true, isMarketRelated: true,
      datelineCountryCode: "XX", industrySlug: "government-policy",
      personas: ["INVESTOR", "BANKER", "CFO", "GOVERNMENT_OFFICIAL", "MINISTER"],
      scores: { egyptImpactScore: 8, economicImpact: 8, politicalImpact: 7, investmentImpact: 8, businessImpact: 5, marketImpact: 7, shortTermRelevance: 8, longTermRelevance: 6, opportunityScore: 3, riskScore: 6, confidence: 85 },
      sources: [
        { sourceName: "IMF Press Center", path: "egypt-mission-review" },
        { sourceName: "Reuters", path: "imf-cairo-mission" },
        { sourceName: "Bloomberg", path: "egypt-imf-review-2026" },
      ],
      organizations: ["imf", "ministry-of-finance-eg"],
      risk: {
        title: "Program review could slip or attach tougher conditions",
        category: "POLITICAL",
        level: "MEDIUM",
        probability: 30,
        potentialImpact: "A delayed or critical review could pressure EGP and raise Egypt's external borrowing costs.",
        whyItMatters: "Markets have priced in a smooth review; a surprise would be a bigger shock than the base case suggests.",
        whatToMonitorNext: "Watch for the mission's concluding statement and any signal on subsidy-reform timelines.",
      },
    },
    {
      slug: "tmg-new-administrative-capital-jv",
      headline: "TMG Holding announces new mixed-use development in New Administrative Capital",
      dek: "The EGP 12 billion project adds residential and retail space in Egypt's flagship new-capital project.",
      whatHappened: "Talaat Moustafa Group (TMG Holding) announced a new EGP 12 billion mixed-use development in the New Administrative Capital, with construction slated to begin next quarter.",
      whyItMatters: "It signals continued private-sector confidence in the New Administrative Capital project despite broader real-estate financing costs.",
      egyptImpact: "Adds to construction-sector activity and jobs, and continues to shift commercial activity toward the new capital.",
      businessImpact: "Positive for construction contractors, building-materials suppliers and real-estate brokers active in the New Capital.",
      whoShouldCare: "Real estate investors, construction contractors, building-materials suppliers.",
      bottomLine: "Bottom line: another large private developer betting on the New Capital is a vote of confidence worth tracking alongside financing costs.",
      daysAgo: 6,
      isEgyptRelated: true, isGovernmentRelated: false, isMarketRelated: false,
      datelineCountryCode: "EG", industrySlug: "real-estate",
      personas: ["INVESTOR", "CEO", "CONSULTANT"],
      scores: { egyptImpactScore: 4, economicImpact: 5, politicalImpact: 1, investmentImpact: 5, businessImpact: 5, marketImpact: 3, shortTermRelevance: 5, longTermRelevance: 5, opportunityScore: 4, riskScore: 2, confidence: 79 },
      sources: [
        { sourceName: "Egyptian Exchange (EGX) — Disclosures", path: "tmg-new-capital-project" },
        { sourceName: "Enterprise (Egypt business news)", path: "tmg-mixed-use-announcement" },
      ],
      companies: ["tmg-holding", "orascom-construction"],
      people: ["person-tmg-chair"],
    },
    {
      slug: "opec-plus-output-decision-egypt-angle",
      headline: "OPEC+ output decision leaves Brent near $74 — a mixed signal for Egypt",
      dek: "Steady output keeps prices range-bound, cutting two ways for an economy that both imports and exports energy.",
      whatHappened: "OPEC+ ministers agreed to maintain current production quotas at their latest meeting, keeping Brent crude trading near $74 per barrel.",
      whyItMatters: "Egypt sits on both sides of the oil trade — a net importer of some refined products while exporting LNG and hosting energy investment — so price direction has offsetting effects.",
      egyptImpact: "Stable prices near current levels limit near-term upside risk to the fuel-subsidy bill while capping potential windfall gains from Egypt's own gas exports.",
      businessImpact: "Energy-intensive importers get near-term price stability; upstream and LNG-exposed companies see less upside than a rally would bring.",
      whoShouldCare: "Energy company executives, government budget planners, importers of refined fuel products.",
      whatHappensNext: "Prices could move on the next OPEC+ meeting or a geopolitical shock — genuinely uncertain, flagged as a scenario rather than a prediction.",
      bottomLine: "Bottom line: steady-as-she-goes here is broadly fine for Egypt's budget planning, even if it caps upside for energy exporters.",
      daysAgo: 8,
      isEgyptRelated: true, isGovernmentRelated: false, isMarketRelated: true,
      datelineCountryCode: "XX", industrySlug: "oil-gas",
      personas: ["INVESTOR", "CFO", "GOVERNMENT_OFFICIAL", "CEO"],
      scores: { egyptImpactScore: 5, economicImpact: 6, politicalImpact: 2, investmentImpact: 4, businessImpact: 5, marketImpact: 7, shortTermRelevance: 6, longTermRelevance: 4, opportunityScore: 2, riskScore: 3, confidence: 76 },
      sources: [
        { sourceName: "Reuters", path: "opec-plus-output-decision" },
        { sourceName: "Bloomberg", path: "brent-crude-74-opec" },
      ],
      companies: ["exxonmobil", "shell-egypt"],
    },
    {
      slug: "gcc-egypt-investment-fund-pledge",
      headline: "Gulf sovereign fund signals renewed appetite for Egyptian infrastructure assets",
      dek: "Officials point to ports, logistics and renewable energy as priority areas for new commitments.",
      whatHappened: "A Gulf sovereign wealth fund indicated renewed interest in Egyptian infrastructure assets, following earlier large-scale investments in real estate and coastal development.",
      whyItMatters: "GCC capital has been a significant source of FDI and a key EGP-stabilizing inflow in recent years; renewed appetite signals continued confidence.",
      egyptImpact: "Further GCC investment would support foreign-currency reserves and could accelerate specific port, logistics or renewable-energy projects.",
      businessImpact: "Positive for Egyptian infrastructure developers, ports operators and renewable-energy project sponsors seeking capital partners.",
      whoShouldCare: "Infrastructure developers, renewable-energy sponsors, investment bankers structuring GCC deals.",
      opportunityNote: "Potential opportunity for Egyptian project sponsors in ports, logistics and renewables seeking a GCC capital partner.",
      whatHappensNext: "Specific deal announcements, if they follow, would likely emerge over the coming two to three quarters — a potential scenario, not confirmed.",
      bottomLine: "Bottom line: this is a signal to watch, not a signed deal yet — but it points to where GCC capital may flow next in Egypt.",
      daysAgo: 10,
      isEgyptRelated: true, isGovernmentRelated: false, isMarketRelated: false,
      datelineCountryCode: "SA", industrySlug: "infrastructure",
      personas: ["INVESTOR", "CEO", "BANKER", "CONSULTANT"],
      scores: { egyptImpactScore: 6, economicImpact: 6, politicalImpact: 3, investmentImpact: 8, businessImpact: 5, marketImpact: 3, shortTermRelevance: 5, longTermRelevance: 7, opportunityScore: 7, riskScore: 2, confidence: 62 },
      sources: [
        { sourceName: "Zawya", path: "gcc-fund-egypt-infrastructure" },
        { sourceName: "Bloomberg", path: "gulf-fund-egypt-ports-renewables" },
      ],
      opportunity: {
        title: "GCC capital re-engagement in Egyptian infrastructure",
        whyNow: "Renewed GCC sovereign fund appetite plus Egypt's push to bring in FDI for ports/logistics/renewables creates a matching window.",
        beneficiaries: "Egyptian port operators, logistics developers, renewable energy project sponsors.",
        partners: "GCC sovereign wealth funds and regional infrastructure investors.",
        risks: "Signals of interest don't always convert to signed deals; execution and terms remain to be seen.",
        urgency: "MEDIUM",
        confidence: 55,
        countryCodes: ["EG", "SA"],
      },
    },
    {
      slug: "egypt-fuel-price-adjustment",
      headline: "Egypt adjusts domestic fuel prices under automatic pricing mechanism",
      dek: "The quarterly adjustment reflects global oil price moves and remains within the pre-announced formula.",
      whatHappened: "The Ministry of Petroleum and Mineral Resources implemented the scheduled quarterly domestic fuel price adjustment under the automatic pricing mechanism, raising pump prices for two of four fuel grades.",
      whyItMatters: "The automatic pricing mechanism is a core piece of Egypt's subsidy-reform program monitored closely by the IMF and investors.",
      egyptImpact: "Keeps the fuel subsidy bill from ballooning with global oil prices, supporting the fiscal consolidation path.",
      businessImpact: "Transport and logistics operators face modestly higher fuel costs; broader inflation pass-through is limited given this round was within expectations.",
      whoShouldCare: "Logistics and transport operators, consumer-facing businesses tracking input costs, fiscal-policy watchers.",
      whatHappensNext: null,
      bottomLine: "Bottom line: a routine but important reform signal — Egypt sticking to the pricing formula matters more to investors than the price move itself.",
      daysAgo: 12,
      isEgyptRelated: true, isGovernmentRelated: true, isMarketRelated: false,
      datelineCountryCode: "EG", industrySlug: "oil-gas",
      personas: ["CFO", "GOVERNMENT_OFFICIAL", "CONSULTANT"],
      scores: { egyptImpactScore: 6, economicImpact: 6, politicalImpact: 4, investmentImpact: 4, businessImpact: 4, marketImpact: 2, shortTermRelevance: 5, longTermRelevance: 5, opportunityScore: 1, riskScore: 3, confidence: 84 },
      sources: [
        { sourceName: "Ministry of Finance (Egypt)", path: "fuel-price-mechanism-q-update" },
        { sourceName: "Al-Ahram", path: "fuel-price-adjustment-quarterly" },
      ],
      organizations: ["ministry-of-petroleum-eg"],
    },
    {
      slug: "elsewedy-renewable-power-contract",
      headline: "Elsewedy Electric wins contract for new solar power plant",
      dek: "The project adds to Egypt's renewable capacity buildout under its energy diversification strategy.",
      whatHappened: "Elsewedy Electric announced it had been awarded a contract to build a new utility-scale solar power plant as part of Egypt's renewable-energy expansion program.",
      whyItMatters: "Continues Egypt's push to diversify its electricity mix and free up natural gas for export or industrial use.",
      egyptImpact: "More renewable capacity supports the electricity grid and, over time, could reduce gas burned for power generation.",
      businessImpact: "Positive for Elsewedy Electric's project backlog; broader positive signal for the local renewable-energy supply chain.",
      whoShouldCare: "Renewable energy investors, industrial power users, EPC subcontractors.",
      bottomLine: "Bottom line: another steady step in Egypt's renewables build-out — good for the grid and for Elsewedy's order book.",
      daysAgo: 9,
      isEgyptRelated: true, isGovernmentRelated: false, isMarketRelated: false,
      datelineCountryCode: "EG", industrySlug: "renewable-energy",
      personas: ["INVESTOR", "CEO", "ENTREPRENEUR"],
      scores: { egyptImpactScore: 5, economicImpact: 5, politicalImpact: 1, investmentImpact: 5, businessImpact: 5, marketImpact: 3, shortTermRelevance: 4, longTermRelevance: 6, opportunityScore: 4, riskScore: 1, confidence: 80 },
      sources: [
        { sourceName: "Egyptian Exchange (EGX) — Disclosures", path: "elsewedy-solar-contract" },
        { sourceName: "Enterprise (Egypt business news)", path: "elsewedy-renewable-award" },
      ],
      companies: ["elsewedy-electric"],
    },
    {
      slug: "us-fed-rate-path-egypt-angle",
      headline: "Fed signals slower pace of cuts — a factor for EM flows including Egypt",
      dek: "A more cautious US rate path could temper the pace of capital returning to emerging markets.",
      whatHappened: "Federal Reserve officials signaled a more gradual pace of interest-rate cuts than markets had priced in, citing persistent services inflation.",
      whyItMatters: "US rate expectations are a major driver of capital flows into emerging markets like Egypt, which depends partly on foreign portfolio inflows into local debt.",
      egyptImpact: "A slower Fed easing path could modestly reduce the pace of foreign inflows into Egyptian treasury bills relative to a faster-cuts scenario, though Egypt's own high real rates remain a draw.",
      businessImpact: "Relevant for treasurers and investors weighing EM fixed-income allocation and FX hedging costs.",
      whoShouldCare: "Portfolio investors, bank treasury teams, macro-focused CFOs.",
      whatHappensNext: "The Fed's next meeting and inflation data will shape whether this cautious tone persists — a scenario to watch, not a certainty.",
      bottomLine: "Bottom line: this is a headwind at the margin for EM inflows, not a reversal — Egypt's real-rate advantage still does a lot of the work.",
      daysAgo: 2,
      isEgyptRelated: false, isGovernmentRelated: false, isMarketRelated: true,
      datelineCountryCode: "US", industrySlug: "financial-markets",
      personas: ["INVESTOR", "BANKER", "CFO"],
      scores: { egyptImpactScore: 4, economicImpact: 5, politicalImpact: 1, investmentImpact: 6, businessImpact: 3, marketImpact: 7, shortTermRelevance: 6, longTermRelevance: 4, opportunityScore: 2, riskScore: 4, confidence: 72 },
      sources: [
        { sourceName: "Bloomberg", path: "fed-rate-path-signal" },
        { sourceName: "Reuters", path: "fed-officials-gradual-cuts" },
      ],
    },
  ];

  const eventIdBySlug = new Map<string, string>();

  for (const e of events) {
    const existing = await prisma.intelligenceEvent.findUnique({ where: { slug: e.slug } });
    if (existing) {
      eventIdBySlug.set(e.slug, existing.id);
      continue;
    }

    const eventDate = new Date(Date.now() - e.daysAgo * 24 * 60 * 60 * 1000);

    const created = await prisma.$transaction(async (tx) => {
      const sourceRows = await tx.source.findMany({
        where: { name: { in: e.sources.map((s) => s.sourceName) } },
      });
      const sourceRowByName = new Map(sourceRows.map((s) => [s.name, s]));
      const primaryCount = e.sources.filter(
        (s) => sourceRowByName.get(s.sourceName)?.sourceType === "PRIMARY"
      ).length;

      const event = await tx.intelligenceEvent.create({
        data: {
          slug: e.slug,
          headline: e.headline,
          dek: e.dek,
          whatHappened: e.whatHappened,
          whyItMatters: e.whyItMatters,
          egyptImpact: e.egyptImpact,
          businessImpact: e.businessImpact,
          whoShouldCare: e.whoShouldCare,
          opportunityNote: e.opportunityNote ?? null,
          riskNote: e.riskNote ?? null,
          whatHappensNext: e.whatHappensNext ?? null,
          bottomLine: e.bottomLine,
          eventDate,
          publishedAt: eventDate,
          status: "PUBLISHED",
          isEgyptRelated: e.isEgyptRelated,
          isGovernmentRelated: e.isGovernmentRelated,
          isMarketRelated: e.isMarketRelated,
          datelineCountryId: countryByCode.get(e.datelineCountryCode),
          primaryIndustryId: e.industrySlug ? industryBySlug.get(e.industrySlug) : null,
          relevantPersonas: e.personas as never,
          sourceCount: e.sources.length,
          primarySourceCount: primaryCount,
          isDemo: true,
        },
      });

      for (const s of e.sources) {
        const sourceRow = sourceRowByName.get(s.sourceName);
        if (!sourceRow) continue;
        await tx.eventSource.create({
          data: {
            intelligenceEventId: event.id,
            sourceId: sourceRow.id,
            url: `https://example.org/demo/impact-intelligence/${e.slug}--${s.path}`,
            publishedAt: eventDate,
            isPrimary: sourceRow.sourceType === "PRIMARY",
          },
        });
      }

      await tx.impactScore.create({
        data: { intelligenceEventId: event.id, ...e.scores, methodology: "demo-seed-v1" },
      });

      for (const companySlug of e.companies ?? []) {
        const companyId = companyIdBySlug.get(companySlug);
        if (companyId) {
          await tx.eventEntity.create({
            data: { intelligenceEventId: event.id, kind: "COMPANY", companyId },
          });
        }
      }
      for (const personSlug of e.people ?? []) {
        const personId = personIdBySlug.get(personSlug);
        if (personId) {
          await tx.eventEntity.create({
            data: { intelligenceEventId: event.id, kind: "PERSON", personId },
          });
        }
      }
      for (const orgSlug of e.organizations ?? []) {
        const organizationId = orgIdBySlug.get(orgSlug);
        if (organizationId) {
          await tx.eventEntity.create({
            data: { intelligenceEventId: event.id, kind: "ORGANIZATION", organizationId },
          });
        }
      }

      if (e.opportunity) {
        const opp = await tx.opportunity.create({
          data: {
            intelligenceEventId: event.id,
            title: e.opportunity.title,
            industryId: e.industrySlug ? industryBySlug.get(e.industrySlug) : null,
            whyNow: e.opportunity.whyNow,
            potentialEgyptianBeneficiaries: e.opportunity.beneficiaries,
            potentialInternationalPartners: e.opportunity.partners,
            potentialRisks: e.opportunity.risks,
            urgency: e.opportunity.urgency as never,
            confidence: e.opportunity.confidence,
            status: "PUBLISHED",
            isDemo: true,
          },
        });
        for (const code of e.opportunity.countryCodes) {
          const countryId = countryByCode.get(code);
          if (countryId) {
            await tx.opportunityCountry.create({ data: { opportunityId: opp.id, countryId } });
          }
        }
      }

      if (e.risk) {
        await tx.risk.create({
          data: {
            intelligenceEventId: event.id,
            title: e.risk.title,
            category: e.risk.category as never,
            level: e.risk.level as never,
            probability: e.risk.probability,
            potentialImpact: e.risk.potentialImpact,
            whyItMatters: e.risk.whyItMatters,
            whatToMonitorNext: e.risk.whatToMonitorNext,
            status: "PUBLISHED",
            isDemo: true,
          },
        });
      }

      return event;
    });

    eventIdBySlug.set(e.slug, created.id);
  }

  // ---------------------------------------------------------------------
  // Run a couple of raw items through the REAL pipeline (mock provider)
  // so the admin review queue has live-pipeline-produced content to
  // demonstrate, not just hand-authored showcase stories above.
  // ---------------------------------------------------------------------
  const pipelineDemoSourceNames = ["Al-Ahram", "Daily News Egypt"];
  const pipelineSources = await prisma.source.findMany({
    where: { name: { in: pipelineDemoSourceNames } },
  });
  if (pipelineSources.length === 2) {
    const alreadyRan = await prisma.newsItem.findFirst({
      where: { url: "https://example.org/demo/pipeline-sample/article-1" },
    });
    if (!alreadyRan) {
      const now = new Date();
      await prisma.newsItem.create({
        data: {
          sourceId: pipelineSources[0].id,
          title: "Egypt and regional partner explore new trade corridor",
          url: "https://example.org/demo/pipeline-sample/article-1",
          excerpt:
            "Officials discussed a proposed logistics corridor aimed at cutting freight times between Egyptian and regional ports.",
          publishedAt: now,
          rawHash: "demo-pipeline-1",
          status: "RAW",
        },
      });
      await prisma.newsItem.create({
        data: {
          sourceId: pipelineSources[1].id,
          title: "New logistics corridor floated between Egypt and regional ports",
          url: "https://example.org/demo/pipeline-sample/article-2",
          excerpt:
            "A proposed freight corridor could shorten shipping times, officials said during a bilateral trade meeting.",
          publishedAt: now,
          rawHash: "demo-pipeline-2",
          status: "RAW",
        },
      });

      const summary = await runPipeline({
        sourceIds: pipelineSources.map((s) => s.id),
        isDemo: true,
        actorLabel: "seed:demo-pipeline-sample",
      });
      console.log(
        `Ran demo item(s) through the real pipeline (mock AI provider): ${JSON.stringify(summary)}`
      );
    }
  }

  console.log(
    `Demo content: ${orgDefs.length} organizations, ${sourceDefs.length} sources, ${companyDefs.length} companies, ${peopleDefs.length} people, ${marketDefs.length} market rows, ${events.length} intelligence events.`
  );
}

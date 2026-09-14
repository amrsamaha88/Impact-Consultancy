// Shared, client-safe constant lists. These intentionally mirror the enums
// in prisma/schema.prisma (Persona, Region, RiskCategory, etc.) rather than
// importing them from "@prisma/client" — that package pulls in server-only
// runtime code we never want in a client bundle. Keep both in sync; a unit
// test (tests/unit/constants.test.ts) checks they don't drift.

export const PERSONAS = [
  { value: "ENTREPRENEUR", label: "Entrepreneur" },
  { value: "BUSINESS_OWNER", label: "Business Owner" },
  { value: "CEO", label: "CEO" },
  { value: "CFO", label: "CFO" },
  { value: "INVESTOR", label: "Investor" },
  { value: "BANKER", label: "Banker" },
  { value: "CONSULTANT", label: "Consultant" },
  { value: "GOVERNMENT_OFFICIAL", label: "Government Official" },
  { value: "MINISTER", label: "Minister / Senior Government Executive" },
  { value: "CORPORATE_EXECUTIVE", label: "Corporate Executive" },
  { value: "LAWYER", label: "Lawyer" },
  { value: "JOURNALIST", label: "Journalist" },
  { value: "RESEARCHER", label: "Researcher" },
  { value: "OTHER", label: "Other" },
] as const;

export type PersonaValue = (typeof PERSONAS)[number]["value"];

export const REGIONS = [
  { value: "EGYPT", label: "Egypt" },
  { value: "GCC", label: "GCC" },
  { value: "AFRICA", label: "Africa" },
  { value: "EUROPE", label: "Europe" },
  { value: "UNITED_STATES", label: "United States" },
  { value: "CANADA", label: "Canada" },
  { value: "LATIN_AMERICA", label: "Latin America" },
  { value: "ASIA", label: "Asia" },
  { value: "CHINA", label: "China" },
  { value: "INDIA", label: "India" },
  { value: "RUSSIA_CIS", label: "Russia / CIS" },
  { value: "INTERNATIONAL_ORG", label: "International Organizations" },
  { value: "OTHER", label: "Other" },
] as const;

export const RISK_CATEGORIES = [
  { value: "POLITICAL", label: "Political" },
  { value: "CURRENCY", label: "Currency" },
  { value: "INTEREST_RATE", label: "Interest Rate" },
  { value: "COMMODITY", label: "Commodity" },
  { value: "ENERGY", label: "Energy" },
  { value: "TRADE", label: "Trade" },
  { value: "SUPPLY_CHAIN", label: "Supply Chain" },
  { value: "GEOPOLITICAL", label: "Geopolitical" },
  { value: "REGULATORY", label: "Regulatory" },
  { value: "MARKET", label: "Market" },
] as const;

export const RISK_LEVELS = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;

export const OPPORTUNITY_URGENCY = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;

export const SOURCE_TYPES = ["PRIMARY", "SECONDARY", "TERTIARY"] as const;

export const SOURCE_KINDS = [
  { value: "PRESIDENCY", label: "Presidency" },
  { value: "GOVERNMENT", label: "Government" },
  { value: "MINISTRY", label: "Ministry" },
  { value: "CENTRAL_BANK", label: "Central Bank" },
  { value: "REGULATOR", label: "Regulator" },
  { value: "EXCHANGE", label: "Exchange" },
  { value: "COMPANY", label: "Company" },
  { value: "INTERNATIONAL_ORG", label: "International Organization" },
  { value: "SOVEREIGN_FUND", label: "Sovereign Wealth Fund" },
  { value: "NEWS_AGENCY", label: "News Agency" },
  { value: "NEWSPAPER", label: "Newspaper" },
  { value: "BROADCASTER", label: "Broadcaster" },
  { value: "RESEARCH", label: "Research" },
  { value: "OTHER", label: "Other" },
] as const;

export const ALERT_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;

export const SUBSCRIPTION_PLANS = [
  { value: "FREE", label: "Free" },
  { value: "PRO", label: "Pro" },
  { value: "EXECUTIVE", label: "Executive" },
  { value: "ENTERPRISE", label: "Enterprise" },
] as const;

/// Dashboard primary navigation, in order — spec §15.
export const DASHBOARD_NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/dashboard/egypt", label: "Egypt" },
  { href: "/dashboard/world", label: "World → Egypt" },
  { href: "/dashboard/markets", label: "Markets" },
  { href: "/dashboard/companies", label: "Companies" },
  { href: "/dashboard/people", label: "People & Power" },
  { href: "/dashboard/government", label: "Government" },
  { href: "/dashboard/industries", label: "Industries" },
  { href: "/dashboard/opportunities", label: "Opportunities" },
  { href: "/dashboard/risks", label: "Risks" },
  { href: "/dashboard/watchlist", label: "My Watchlist" },
  { href: "/dashboard/ask", label: "Ask Impact AI" },
  { href: "/dashboard/reports", label: "Reports" },
  { href: "/dashboard/settings", label: "Settings" },
] as const;

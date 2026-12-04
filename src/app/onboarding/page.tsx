import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db";
import { OnboardingForm } from "@/components/onboarding/onboarding-form";

export const metadata: Metadata = { title: "Set up your intelligence profile" };

export default async function OnboardingPage() {
  const user = await requireUser("/onboarding");

  const [countries, industries, companies, people] = await Promise.all([
    prisma.country.findMany({ orderBy: { name: "asc" } }),
    prisma.industry.findMany({ orderBy: { name: "asc" } }),
    prisma.company.findMany({
      where: { isMonitored: true },
      orderBy: { name: "asc" },
      take: 40,
    }),
    prisma.person.findMany({
      where: { isMonitored: true },
      orderBy: { name: "asc" },
      take: 40,
    }),
  ]);

  return (
    <div className="min-h-screen bg-paper">
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="mb-8 text-center">
          <p className="text-sm font-medium text-gold-600">Step 1 of 1 — takes about a minute</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-text-primary">
            Tell us who you are
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-text-secondary">
            We personalize your daily brief, dashboard and alerts around your role, sectors and
            countries — two people never get the same feed.
          </p>
        </div>
        <OnboardingForm
          countries={countries}
          industries={industries}
          companies={companies}
          people={people}
          defaultName={user.profile?.name ?? ""}
        />
      </div>
    </div>
  );
}

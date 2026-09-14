import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProfileForm, PasswordForm, EmailPreferencesForm } from "@/components/dashboard/settings-forms";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const sessionUser = await requireUser("/dashboard/settings");

  const [profile, emailSub, subscription] = await Promise.all([
    prisma.userProfile.findUnique({ where: { userId: sessionUser.id } }),
    prisma.emailSubscription.findUnique({ where: { userId: sessionUser.id } }),
    prisma.subscription.findUnique({ where: { userId: sessionUser.id }, include: { plan: true } }),
  ]);

  return (
    <div>
      <PageHeader title="Settings" subtitle="Manage your profile, preferences and subscription." />
      <div className="mx-auto max-w-3xl space-y-6 p-4 sm:p-6">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <ProfileForm
              defaultName={profile?.name ?? ""}
              defaultJobTitle={profile?.jobTitle ?? ""}
              defaultCompany={profile?.company ?? ""}
              defaultPersona={profile?.persona ?? "ENTREPRENEUR"}
            />
            <Link
              href="/onboarding"
              className="mt-4 inline-block text-sm font-medium text-gold-600 hover:underline"
            >
              Edit sectors, countries, topics &amp; watchlist preferences →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Email preferences</CardTitle>
          </CardHeader>
          <CardContent>
            <EmailPreferencesForm
              dailyBrief={emailSub?.isDailyBriefEnabled ?? true}
              alertEmails={emailSub?.isAlertEmailEnabled ?? true}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Subscription</CardTitle>
          </CardHeader>
          <CardContent>
            {subscription ? (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-text-primary">{subscription.plan.name}</p>
                  <Badge tone={subscription.status === "ACTIVE" ? "opportunity" : "neutral"}>
                    {subscription.status}
                  </Badge>
                </div>
                <ButtonLink href="/pricing" variant="secondary" size="sm">
                  Change plan
                </ButtonLink>
              </div>
            ) : (
              <ButtonLink href="/pricing" size="sm">
                Choose a plan
              </ButtonLink>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Password</CardTitle>
          </CardHeader>
          <CardContent>
            <PasswordForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

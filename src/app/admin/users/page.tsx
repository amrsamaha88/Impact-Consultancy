import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/guards";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UserRowActions } from "@/components/admin/user-row-actions";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin — Users" };

export default async function AdminUsersPage() {
  const me = await requireAdmin();
  const users = await prisma.user.findMany({
    include: { profile: true, subscription: { include: { plan: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div>
      <PageHeader title="Users" subtitle={`${users.length} registered users.`} />
      <div className="mx-auto max-w-6xl space-y-2 p-4 sm:p-6">
        {users.map((u) => (
          <Card key={u.id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-text-primary">
                    {u.profile?.name ?? "(no profile)"}
                  </span>
                  <span className="text-xs text-text-muted">{u.email}</span>
                  <Badge tone={u.role === "ADMIN" ? "gold" : "neutral"}>{u.role}</Badge>
                  <Badge tone={u.isActive ? "opportunity" : "risk"}>
                    {u.isActive ? "Active" : "Deactivated"}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-text-muted">
                  {u.subscription?.plan.name ?? "No plan"} · joined {formatDate(u.createdAt)}
                  {u.lastLoginAt ? ` · last login ${formatDate(u.lastLoginAt)}` : ""}
                </p>
              </div>
              <UserRowActions userId={u.id} isActive={u.isActive} role={u.role} isSelf={u.id === me.id} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

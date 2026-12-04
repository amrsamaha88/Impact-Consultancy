import "server-only";
import { redirect } from "next/navigation";
import { getSessionUser, type SessionUser } from "./session";

/// For Server Components / Server Actions that require a signed-in user.
/// Redirects to /login (preserving the intended destination) if absent.
export async function requireUser(next?: string): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    const target = next ? `/login?next=${encodeURIComponent(next)}` : "/login";
    redirect(target);
  }
  return user;
}

/// For admin-only routes. Non-admins are bounced to the regular dashboard
/// rather than shown a 403 page — keeps the surface area small.
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    redirect("/dashboard");
  }
  return user;
}

/// Non-throwing variant for places that render differently for signed-in
/// vs anonymous visitors (marketing pages, layout chrome).
export async function getOptionalUser(): Promise<SessionUser | null> {
  return getSessionUser();
}

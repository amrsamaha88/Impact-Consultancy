import "server-only";
import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { prisma } from "@/lib/db";
import type { User } from "@prisma/client";
import { SESSION_COOKIE } from "./cookie";

export { SESSION_COOKIE };
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function getRequestMeta() {
  const h = await headers();
  const forwardedFor = h.get("x-forwarded-for");
  const ipAddress = forwardedFor?.split(",")[0]?.trim() ?? null;
  const userAgent = h.get("user-agent");
  return { ipAddress, userAgent };
}

/// Creates a DB-backed session (opaque random token, only its SHA-256 hash
/// is stored) and sets the httpOnly cookie. We use an opaque token + DB
/// row rather than a signed JWT so sessions can be revoked instantly
/// (logout, "log out everywhere", admin-disables-user) without needing a
/// token blocklist.
export async function createSession(userId: string): Promise<void> {
  const token = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  const { ipAddress, userAgent } = await getRequestMeta();

  await prisma.session.create({
    data: { userId, tokenHash, expiresAt, ipAddress, userAgent },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.session
      .updateMany({
        where: { tokenHash: hashToken(token), revokedAt: null },
        data: { revokedAt: new Date() },
      })
      .catch(() => undefined);
  }
  cookieStore.delete(SESSION_COOKIE);
}

export type SessionUser = User & {
  profile: { name: string; persona: string | null } | null;
};

/// Reads the session cookie, validates it against the DB (exists, not
/// revoked, not expired, owning user still active) and returns the user.
/// Returns null for any anonymous/invalid/expired session — callers
/// decide whether that means "redirect to login" (guards.ts) or
/// "render the anonymous view".
export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const tokenHash = hashToken(token);
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: { user: { include: { profile: true } } },
  });

  if (!session || session.revokedAt) return null;
  if (session.expiresAt < new Date()) return null;
  if (!session.user.isActive) return null;

  return session.user;
}

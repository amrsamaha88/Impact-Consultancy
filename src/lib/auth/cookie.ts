// Deliberately dependency-free (no "server-only", no Prisma) so proxy.ts
// can import just the cookie name without pulling the DB client into the
// proxy bundle.
export const SESSION_COOKIE = "impact_session";

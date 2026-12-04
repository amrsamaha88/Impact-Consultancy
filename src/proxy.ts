import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth/cookie";

// Next.js 16 renamed `middleware.ts` to `proxy.ts` (the `edge` runtime is
// no longer supported here — this always runs on the Node.js runtime).
// This is a *fast* gate only: it checks whether a session cookie is
// present so anonymous visitors get redirected to /login before we ever
// render a protected route. It is NOT the authoritative check — that
// happens in src/lib/auth/guards.ts (requireUser/requireAdmin), which
// validates the session against the database (revocation, expiry, role,
// active status) inside the dashboard/admin layouts. Keeping the DB
// lookup out of the proxy avoids an extra round trip on every request,
// including static assets that slip through the matcher.
export function proxy(request: NextRequest) {
  const hasSession = request.cookies.has(SESSION_COOKIE);

  if (!hasSession) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};

/// Shared auth check for cron-triggered routes (Vercel Cron, or any
/// external scheduler) — expects `Authorization: Bearer <CRON_SECRET>`.
/// Refuses to run if CRON_SECRET isn't configured, rather than falling
/// open.
export function isAuthorizedCronRequest(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const auth = request.headers.get("authorization");
  return auth === `Bearer ${secret}`;
}

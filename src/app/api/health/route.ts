import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAIConfigured } from "@/lib/ai";
import { isStripeConfigured } from "@/lib/stripe/client";

export const runtime = "nodejs";

/// Basic health check for uptime monitoring / load balancers — checks
/// the database is reachable and reports which optional integrations
/// are configured (never their values). No auth required; returns
/// nothing sensitive.
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      ok: true,
      database: "connected",
      ai: isAIConfigured() ? "configured" : "mock-fallback",
      stripe: isStripeConfigured() ? "configured" : "not-configured",
      email: process.env.EMAIL_PROVIDER_API_KEY ? "configured" : "console-fallback",
      time: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, database: "unreachable", error: error instanceof Error ? error.message : "unknown" },
      { status: 503 }
    );
  }
}

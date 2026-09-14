import type { NextConfig } from "next";

// A same-origin-only CSP: this app never loads third-party scripts
// (Google Fonts are self-hosted at build time via next/font, so no
// runtime font requests either) and doesn't rely on nonces, so
// 'unsafe-inline' on script/style is the pragmatic baseline that keeps
// RSC hydration and Tailwind working without breaking the app. Applied
// in production only, so it never interferes with Turbopack's dev
// tooling. `frame-ancestors` is deliberately left unset here for the
// same embeddability reason X-Frame-Options is omitted below — set it
// to your specific parent site's origin in production once you know it
// (see SECURITY.md and DEPLOYMENT.md).
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
].join("; ");

const nextConfig: NextConfig = {
  // Impact Intelligence is designed to be embedded into the existing
  // company website (as /intelligence or a subdomain) — see
  // DEPLOYMENT.md. We intentionally do not set X-Frame-Options/DENY so a
  // same-origin (or explicitly trusted) parent site can frame it.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          ...(process.env.NODE_ENV === "production"
            ? [{ key: "Content-Security-Policy", value: CSP }]
            : []),
        ],
      },
    ];
  },
};

export default nextConfig;

import type { NextConfig } from "next";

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
        ],
      },
    ];
  },
};

export default nextConfig;

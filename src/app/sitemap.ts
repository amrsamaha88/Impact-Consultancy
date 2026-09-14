import type { MetadataRoute } from "next";
import { SEO_PAGES } from "@/lib/marketing/seo-pages";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const staticRoutes = ["", "/pricing", "/privacy", "/terms", "/login", "/register"];

  return [
    ...staticRoutes.map((route) => ({
      url: `${base}${route}`,
      lastModified: new Date(),
    })),
    ...SEO_PAGES.map((p) => ({
      url: `${base}/${p.slug}`,
      lastModified: new Date(),
    })),
  ];
}

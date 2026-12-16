import type { MetadataRoute } from "next";

import { site, siteLive } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (!siteLive) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/app$", "/app/", "/api/"] },
    sitemap: new URL("/sitemap.xml", site.url).href,
  };
}

import type { MetadataRoute } from "next";

import { legalSlugs } from "@/lib/legal";
import { site, siteLive } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (!siteLive) {
    // The policies stay readable: platforms check them in app review.
    return {
      rules: {
        userAgent: "*",
        allow: legalSlugs.map((slug) => `/${slug}`),
        disallow: "/",
      },
    };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/app$", "/app/", "/api/"] },
    sitemap: new URL("/sitemap.xml", site.url).href,
  };
}

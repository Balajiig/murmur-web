import type { MetadataRoute } from "next";

import { site } from "@/lib/site";

const paths = ["/", "/pricing", "/privacy", "/terms", "/refund", "/disclaimer"];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({ url: new URL(path, site.url).href }));
}

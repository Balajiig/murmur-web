import type { MetadataRoute } from "next";

import { legalSlugs } from "@/lib/legal";
import { site } from "@/lib/site";

const paths = ["/", "/pricing", ...legalSlugs.map((slug) => `/${slug}`)];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({ url: new URL(path, site.url).href }));
}

import "server-only";

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import matter from "gray-matter";

import { site } from "@/lib/site";

export type LegalSlug = "privacy" | "terms" | "refund" | "disclaimer";

export const legalTitles: Record<LegalSlug, string> = {
  privacy: "Privacy Policy",
  terms: "Terms of Service",
  refund: "Refund Policy",
  disclaimer: "Disclaimer",
};

export interface LegalDocument {
  title: string;
  lastUpdated: string | null;
  /** Null while the markdown file has not been supplied. */
  body: string | null;
}

// YAML turns an unquoted 2026-01-31 into a Date at UTC midnight.
function formatDate(value: unknown): string | null {
  if (value instanceof Date) {
    return value.toLocaleDateString("en-IN", {
      dateStyle: "long",
      timeZone: "UTC",
    });
  }
  return typeof value === "string" && value.trim() ? value : null;
}

/**
 * The page header already shows the title and date from the front matter, so
 * their copies at the top of the body are not rendered a second time.
 */
function prepareBody(content: string): string {
  const body = content
    .replace(/^\s*# .+\r?\n/, "")
    .replace(/^\s*\*\*Last updated:\*\*.*\r?\n/, "");
  return site.supportEmail
    ? body.replaceAll("[SUPPORT EMAIL]", site.supportEmail)
    : body;
}

export function getLegalDocument(slug: LegalSlug): LegalDocument {
  const file = join(process.cwd(), "src/content/legal", `${slug}.md`);
  if (!existsSync(file)) {
    return { title: legalTitles[slug], lastUpdated: null, body: null };
  }
  const { data, content } = matter(readFileSync(file, "utf8"));
  return {
    title: typeof data.title === "string" ? data.title : legalTitles[slug],
    lastUpdated: formatDate(data.lastUpdated),
    body: prepareBody(content),
  };
}

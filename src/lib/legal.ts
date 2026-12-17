import "server-only";

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import matter from "gray-matter";

import { extractHeadings } from "@/lib/markdown-headings";
import { site } from "@/lib/site";

export const legalSlugs = [
  "privacy",
  "terms",
  "refund",
  "disclaimer",
  "data-deletion",
] as const;

export type LegalSlug = (typeof legalSlugs)[number];

export const legalTitles: Record<LegalSlug, string> = {
  privacy: "Privacy Policy",
  terms: "Terms of Service",
  refund: "Refund Policy",
  disclaimer: "Disclaimer",
  "data-deletion": "Data Deletion Instructions",
};

/** For pages that stay indexable while the rest of the site is a preview. */
export const publicRobots = { index: true, follow: true } as const;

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
  return body.replaceAll("[SUPPORT EMAIL]", site.supportEmail);
}

function readDocument(slug: LegalSlug) {
  const file = join(process.cwd(), "src/content/legal", `${slug}.md`);
  return existsSync(file) ? matter(readFileSync(file, "utf8")) : null;
}

/**
 * The privacy policy's lastUpdated as YYYY-MM-DD. Users accept this version,
 * and are asked again once it changes.
 */
export function getPolicyVersion(): string {
  const value: unknown = readDocument("privacy")?.data.lastUpdated;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return typeof value === "string" ? value.trim() : "";
}

export function getLegalDocument(slug: LegalSlug): LegalDocument {
  const document = readDocument(slug);
  if (!document) {
    return { title: legalTitles[slug], lastUpdated: null, body: null };
  }
  const { data, content } = document;
  return {
    title: typeof data.title === "string" ? data.title : legalTitles[slug],
    lastUpdated: formatDate(data.lastUpdated),
    body: prepareBody(content),
  };
}

/**
 * The privacy policy section about each platform, by the heading ids the legal
 * page gives them. Falls back to the section on connected platforms, then to
 * the top of the page.
 */
export function getPrivacySections(): Record<
  "meta" | "youtube" | "linkedin" | "x",
  string
> {
  const body = getLegalDocument("privacy").body ?? "";
  const headings = extractHeadings(body);
  const find = (pattern: RegExp) =>
    headings.find((heading) => pattern.test(heading.text))?.id;
  const fallback = find(/connected platforms/i) ?? "";
  const link = (pattern: RegExp) => `/privacy#${find(pattern) ?? fallback}`;
  return {
    meta: link(/\bmeta\b|instagram|facebook|threads/i),
    youtube: link(/youtube|google/i),
    linkedin: link(/linkedin/i),
    x: link(/\bx\b|twitter/i),
  };
}

import type { Metadata } from "next";

import { LegalPage } from "@/components/legal/legal-page";
import { getLegalDocument, publicRobots } from "@/lib/legal";

export function generateMetadata(): Metadata {
  const { title, body } = getLegalDocument("disclaimer");
  // Indexable even before launch: platforms read these pages in app review.
  return {
    title: { absolute: `${title} – Murmur` },
    robots: body ? publicRobots : { index: false },
  };
}

export default function DisclaimerPage() {
  return <LegalPage slug="disclaimer" />;
}

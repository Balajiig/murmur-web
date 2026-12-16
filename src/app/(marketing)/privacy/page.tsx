import type { Metadata } from "next";

import { LegalPage } from "@/components/legal/legal-page";
import { getLegalDocument } from "@/lib/legal";

export function generateMetadata(): Metadata {
  const { title, body } = getLegalDocument("privacy");
  return { title, robots: body ? undefined : { index: false } };
}

export default function PrivacyPage() {
  return <LegalPage slug="privacy" />;
}

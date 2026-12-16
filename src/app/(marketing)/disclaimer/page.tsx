import type { Metadata } from "next";

import { LegalPage } from "@/components/legal/legal-page";
import { getLegalDocument } from "@/lib/legal";

export function generateMetadata(): Metadata {
  const { title, body } = getLegalDocument("disclaimer");
  return { title, robots: body ? undefined : { index: false } };
}

export default function DisclaimerPage() {
  return <LegalPage slug="disclaimer" />;
}

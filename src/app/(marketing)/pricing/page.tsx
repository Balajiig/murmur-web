import type { Metadata } from "next";

import { Faq } from "@/components/marketing/sections/faq";
import { FinalCta } from "@/components/marketing/sections/final-cta";
import { Pricing } from "@/components/marketing/sections/pricing";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Starter, Growth and Agency plans for Murmur. Every plan starts with a free trial and includes onboarding support.",
};

export default function PricingPage() {
  return (
    <>
      <Pricing headingLevel="h1" />
      <Faq />
      <FinalCta />
    </>
  );
}

import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { Section, SectionHeading } from "@/components/marketing/section";
import { HomePricing } from "@/components/pricing/pricing-explorer";
import { hasSession } from "@/components/pricing/session";

async function SessionHomePricing() {
  return <HomePricing signedIn={await hasSession()} />;
}

export function Pricing() {
  return (
    <Section id="pricing" labelledBy="pricing-title">
      <SectionHeading
        id="pricing-title"
        title="Simple plans, one flock"
        intro="Start with a free trial. Switch or cancel whenever you like."
        className="mx-auto text-center"
      />
      <Suspense fallback={<HomePricing signedIn={false} />}>
        <SessionHomePricing />
      </Suspense>
      <p className="mt-6 text-center">
        <Link
          href="/pricing"
          className="inline-flex items-center gap-1.5 font-medium text-primary-strong underline-offset-4 hover:text-primary-hover hover:underline"
        >
          Compare all features
          <ArrowRightIcon aria-hidden className="size-4" />
        </Link>
      </p>
    </Section>
  );
}

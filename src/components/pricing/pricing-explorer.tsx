"use client";

import { AddOns } from "@/components/pricing/add-ons";
import { BillingToggle } from "@/components/pricing/billing-toggle";
import { ComparisonAccordion } from "@/components/pricing/comparison-accordion";
import { ComparisonTable } from "@/components/pricing/comparison-table";
import { CurrencyToggle } from "@/components/pricing/currency-toggle";
import { PlanCard } from "@/components/pricing/plan-card";
import { PricingCtaBand } from "@/components/pricing/pricing-cta-band";
import { PricingFaq } from "@/components/pricing/pricing-faq";
import {
  type PricingChoice,
  useLocalChoice,
  useUrlChoice,
} from "@/components/pricing/use-pricing-choice";
import { Container } from "@/components/marketing/container";
import { type Currency, type PlanId, plans, TRIAL_DAYS } from "@/config/pricing";
import { track } from "@/lib/analytics";
import { ctaHref } from "@/lib/pricing";
import { siteLive, startHref } from "@/lib/site";

type Location = "pricing" | "home";

const taxLine: Record<Currency, string> = {
  INR: "All prices in INR exclude GST, added at checkout.",
  USD: "Taxes may apply based on your location.",
};

/** Links, toggles and events shared by the pricing page and the home page. */
function usePlanLinks(choice: PricingChoice, signedIn: boolean, location: Location) {
  const { billing, currency } = choice;
  return {
    hrefFor: (plan: PlanId) =>
      ctaHref({ plan, billing, currency, signedIn, live: siteLive, demoHref: startHref }),
    onCtaClick: (plan: PlanId) =>
      track("pricing_cta_click", { plan, billing, currency, location }),
    setBilling: (value: PricingChoice["billing"]) => {
      choice.setBilling(value);
      track("pricing_toggle_billing", { billing: value, currency, location });
    },
    setCurrency: (value: Currency) => {
      choice.setCurrency(value);
      track("pricing_toggle_currency", { billing, currency: value, location });
    },
  };
}

function Toggles({ choice, links }: { choice: PricingChoice; links: ReturnType<typeof usePlanLinks> }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <BillingToggle value={choice.billing} onChange={links.setBilling} />
      <CurrencyToggle value={choice.currency} onChange={links.setCurrency} />
    </div>
  );
}

function PlanCards({
  choice,
  links,
  headingLevel,
}: {
  choice: PricingChoice;
  links: ReturnType<typeof usePlanLinks>;
  headingLevel: "h2" | "h3";
}) {
  return (
    <>
      <ul className="mt-12 grid gap-8 lg:grid-cols-3 lg:gap-6">
        {plans.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            billing={choice.billing}
            currency={choice.currency}
            href={links.hrefFor(plan.id)}
            onCtaClick={() => links.onCtaClick(plan.id)}
            headingLevel={headingLevel}
          />
        ))}
      </ul>
      <p className="mt-8 text-center text-sm text-muted-foreground">{taxLine[choice.currency]}</p>
    </>
  );
}

function PricingPageBody({ choice, signedIn }: { choice: PricingChoice; signedIn: boolean }) {
  const links = usePlanLinks(choice, signedIn, "pricing");
  return (
    <>
      {/* No overflow clipping on the section itself: it would stop the
          comparison table's header from sticking. */}
      <section aria-labelledby="pricing-title" className="relative pt-16 pb-20 sm:pt-24">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] overflow-hidden">
          <div className="absolute top-0 left-1/2 size-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,var(--primary)_0%,transparent_65%)] opacity-20 blur-3xl" />
        </div>
        <Container className="relative">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold tracking-[0.2em] text-primary-strong uppercase">
              Pricing
            </p>
            <h1
              id="pricing-title"
              className="mt-4 font-display text-4xl leading-[1.05] tracking-display text-balance sm:text-[52px]"
            >
              Plans that grow with your goals
            </h1>
            <p className="mt-5 text-lg text-pretty text-muted-foreground">
              Start free for {TRIAL_DAYS} days. Every plan publishes to all six
              platforms. Cancel anytime.
            </p>
            <div className="mt-8">
              <Toggles choice={choice} links={links} />
            </div>
          </div>
          <PlanCards choice={choice} links={links} headingLevel="h2" />
          <AddOns billing={choice.billing} currency={choice.currency} />
          <section aria-labelledby="compare-title" className="mt-24">
            <h2 id="compare-title" className="mb-6 font-display text-2xl tracking-display sm:text-3xl">
              Compare all features
            </h2>
            <ComparisonTable
              billing={choice.billing}
              currency={choice.currency}
              hrefFor={links.hrefFor}
              onCtaClick={links.onCtaClick}
            />
            <ComparisonAccordion />
          </section>
          <PricingFaq />
        </Container>
      </section>
      <PricingCtaBand
        href={links.hrefFor("growth")}
        onClick={() => links.onCtaClick("growth")}
      />
    </>
  );
}

/** /pricing, with billing and currency kept in the URL. */
export function UrlPricingPage({ signedIn }: { signedIn: boolean }) {
  return <PricingPageBody choice={useUrlChoice()} signedIn={signedIn} />;
}

/** /pricing before the request is known: the defaults, logged out. */
export function DefaultPricingPage() {
  return <PricingPageBody choice={useLocalChoice()} signedIn={false} />;
}

/** The compact version on the home page. Choices are not kept in the URL. */
export function HomePricing({ signedIn }: { signedIn: boolean }) {
  const choice = useLocalChoice();
  const links = usePlanLinks(choice, signedIn, "home");
  return (
    <>
      <div className="mt-8">
        <Toggles choice={choice} links={links} />
      </div>
      <PlanCards choice={choice} links={links} headingLevel="h3" />
    </>
  );
}

"use client";

import { CheckIcon } from "lucide-react";

import { ButtonLink } from "@/components/button-link";
import { PriceTag } from "@/components/pricing/price-tag";
import type { Billing, Currency, Plan } from "@/config/pricing";
import { limitsLine, priceView } from "@/lib/pricing";
import { cn } from "@/lib/utils";

interface PlanCardProps {
  plan: Plan;
  billing: Billing;
  currency: Currency;
  href: string;
  onCtaClick: () => void;
  headingLevel?: "h2" | "h3";
}

export function PlanCard({
  plan,
  billing,
  currency,
  href,
  onCtaClick,
  headingLevel: Heading = "h2",
}: PlanCardProps) {
  const highlighted = plan.highlighted === true;
  return (
    <li
      className={cn(
        "relative flex flex-col rounded-2xl bg-background p-6 sm:p-8",
        highlighted
          ? "order-first border-2 border-primary lg:order-none"
          : "border",
      )}
    >
      {highlighted && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary-strong px-3 py-1 text-xs font-semibold whitespace-nowrap text-primary-foreground">
          Most popular
        </span>
      )}
      <Heading className="font-display text-[22px] leading-tight tracking-display">
        {plan.name}
      </Heading>
      <p className="mt-1 text-muted-foreground">{plan.tagline}</p>
      <PriceTag price={priceView(plan.monthly, currency, billing)} className="mt-6" />
      <ButtonLink
        href={href}
        onClick={onCtaClick}
        variant={highlighted ? "default" : "outline"}
        size="lg"
        aria-label={`${plan.cta.label} of ${plan.name}`}
        className="mt-4 w-full"
      >
        {plan.cta.label}
      </ButtonLink>
      <p className="mt-5 flex flex-wrap justify-center gap-x-2 text-sm text-muted-foreground">
        {limitsLine(plan.limits).map((item, index) => (
          <span key={item}>
            {index > 0 && <span aria-hidden className="mr-2">·</span>}
            {item}
          </span>
        ))}
      </p>
      <hr className="my-6" />
      <ul className="space-y-3">
        {plan.features.map((feature) =>
          feature.endsWith(":") ? (
            <li key={feature} className="font-semibold">
              {feature}
            </li>
          ) : (
            <li key={feature} className="flex gap-3">
              <CheckIcon aria-hidden className="mt-1 size-4 shrink-0 text-primary" />
              {feature}
            </li>
          ),
        )}
      </ul>
    </li>
  );
}

"use client";

import { CheckIcon } from "lucide-react";
import { useState } from "react";

import { ButtonLink } from "@/components/button-link";
import { Badge } from "@/components/ui/badge";
import { plans } from "@/lib/plans";
import { siteLive, startHref } from "@/lib/site";
import { cn } from "@/lib/utils";

type Cycle = "monthly" | "yearly";

const cycles: { value: Cycle; label: string }[] = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

export function PricingPlans({
  headingLevel: Heading,
}: {
  headingLevel: "h2" | "h3";
}) {
  const [cycle, setCycle] = useState<Cycle>("monthly");

  return (
    <>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <div
          role="group"
          aria-label="Billing cycle"
          className="flex rounded-full border p-1"
        >
          {cycles.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={cycle === value}
              onClick={() => setCycle(value)}
              className={cn(
                "h-10 rounded-full px-5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
                cycle === value
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <Badge className="bg-accent text-accent-foreground">
          2 months free on yearly
        </Badge>
      </div>
      <ul className="mt-10 grid gap-6 lg:grid-cols-3">
        {plans.map((plan) => (
          <li
            key={plan.id}
            className={cn(
              "flex flex-col rounded-xl border bg-card p-6 sm:p-8",
              plan.popular && "border-primary ring-1 ring-primary",
            )}
          >
            <div className="flex min-h-7 items-center justify-between gap-3">
              <Heading className="text-xl font-semibold">{plan.name}</Heading>
              {plan.popular && <Badge>Most popular</Badge>}
            </div>
            <p className="mt-2 text-muted-foreground">{plan.summary}</p>
            <p className="mt-6">
              <span className="font-display text-3xl tracking-display">
                {cycle === "monthly" ? plan.monthlyPrice : plan.yearlyPrice}
              </span>{" "}
              <span className="text-muted-foreground">
                / {cycle === "monthly" ? "month" : "year"}
              </span>
            </p>
            <p className="mt-1 text-sm text-muted-foreground">+ GST</p>
            <ul className="mt-6 mb-8 space-y-3">
              {plan.features.map((feature) => (
                <li key={feature} className="flex gap-3">
                  <CheckIcon
                    aria-hidden
                    className="mt-1 size-4 shrink-0 text-primary"
                  />
                  {feature}
                </li>
              ))}
            </ul>
            <ButtonLink
              href={
                siteLive
                  ? `/signup?plan=${plan.id}&cycle=${cycle}`
                  : startHref
              }
              variant={plan.popular ? "default" : "outline"}
              size="lg"
              aria-label={`Start free trial of ${plan.name}`}
              className="mt-auto w-full"
            >
              Start free trial
            </ButtonLink>
          </li>
        ))}
      </ul>
    </>
  );
}

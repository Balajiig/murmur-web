"use client";

import { ButtonLink } from "@/components/button-link";
import { ComparisonValue } from "@/components/pricing/comparison-value";
import {
  type Billing,
  comparisonGroups,
  comparisonRows,
  type Currency,
  type PlanId,
  plans,
} from "@/config/pricing";
import { priceView } from "@/lib/pricing";
import { cn } from "@/lib/utils";

interface ComparisonTableProps {
  billing: Billing;
  currency: Currency;
  hrefFor: (plan: PlanId) => string;
  onCtaClick: (plan: PlanId) => void;
}

const tint = (plan: PlanId) => plans.find((item) => item.id === plan)?.highlighted && "bg-accent";

/**
 * From 768 px. The plan header stays in view under the navbar while the rows
 * scroll. Below 1024 px the table scrolls sideways inside its own box.
 */
export function ComparisonTable({ billing, currency, hrefFor, onCtaClick }: ComparisonTableProps) {
  return (
    <div className="hidden md:block max-lg:overflow-x-auto">
      <table className="w-full min-w-[44rem] border-separate border-spacing-0 text-left">
        <caption className="sr-only">Features in each plan</caption>
        <thead>
          <tr>
            <th scope="col" className="sticky top-16 z-10 w-[34%] border-b bg-background p-4 align-bottom text-sm font-semibold">
              Features
            </th>
            {plans.map((plan) => {
              const price = priceView(plan.monthly, currency, billing);
              return (
                <th
                  key={plan.id}
                  scope="col"
                  className={cn(
                    "sticky top-16 z-10 border-b bg-background p-4 align-bottom font-normal",
                    tint(plan.id),
                  )}
                >
                  <span className="block font-display text-lg tracking-display">{plan.name}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    <span aria-hidden>{price.amount}/mo</span>
                    <span className="sr-only">{price.spoken}</span>
                  </span>
                  <ButtonLink
                    href={hrefFor(plan.id)}
                    onClick={() => onCtaClick(plan.id)}
                    size="sm"
                    variant={plan.highlighted ? "default" : "outline"}
                    aria-label={`${plan.cta.label} of ${plan.name}`}
                    className="mt-3"
                  >
                    {plan.cta.label}
                  </ButtonLink>
                </th>
              );
            })}
          </tr>
        </thead>
        {comparisonGroups.map((group) => (
          <tbody key={group}>
              <tr>
                <th scope="rowgroup" className="px-4 pt-8 pb-2 text-xs font-semibold tracking-[0.12em] uppercase">
                  {group}
                </th>
                {plans.map((plan) => (
                  <td key={plan.id} aria-hidden className={cn(tint(plan.id))} />
                ))}
              </tr>
              {comparisonRows
                .filter((row) => row.group === group)
                .map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="border-b px-4 py-3 text-sm font-normal">
                      {row.label}
                    </th>
                    {plans.map((plan) => (
                      <td key={plan.id} className={cn("border-b px-4 py-3 text-center text-sm", tint(plan.id))}>
                        <ComparisonValue value={row.values[plan.id]} />
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}

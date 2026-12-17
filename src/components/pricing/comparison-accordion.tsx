"use client";

import { ComparisonValue } from "@/components/pricing/comparison-value";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { comparisonGroups, comparisonRows, plans } from "@/config/pricing";

/** Below 768 px: one item per plan, listing every row of the table. */
export function ComparisonAccordion() {
  return (
    <Accordion className="border-y md:hidden">
      {plans.map((plan) => (
        <AccordionItem key={plan.id} value={plan.id}>
          <AccordionTrigger className="items-center py-4 text-base">
            {plan.name}: all features
          </AccordionTrigger>
          <AccordionContent className="pb-6">
            {comparisonGroups.map((group) => (
              <div key={group} className="mt-4 first:mt-0">
                <h3 className="text-xs font-semibold tracking-[0.12em] uppercase">{group}</h3>
                <dl className="mt-2 divide-y">
                  {comparisonRows
                    .filter((row) => row.group === group)
                    .map((row) => (
                      <div key={row.label} className="flex justify-between gap-4 py-2 text-sm">
                        <dt>{row.label}</dt>
                        <dd className="shrink-0 text-right">
                          <ComparisonValue value={row.values[plan.id]} />
                        </dd>
                      </div>
                    ))}
                </dl>
              </div>
            ))}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

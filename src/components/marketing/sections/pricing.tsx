import { PricingPlans } from "@/components/marketing/pricing-plans";
import { Section, SectionHeading } from "@/components/marketing/section";

/** `headingLevel` is "h1" on /pricing, where this is the page's main title. */
export function Pricing({
  headingLevel = "h2",
}: {
  headingLevel?: "h1" | "h2";
}) {
  return (
    <Section id="pricing" labelledBy="pricing-title">
      <SectionHeading
        id="pricing-title"
        as={headingLevel}
        title="Simple plans, one flock"
        intro="Start with a free trial. Switch or cancel whenever you like."
        className="mx-auto text-center"
      />
      <PricingPlans headingLevel={headingLevel === "h1" ? "h2" : "h3"} />
    </Section>
  );
}

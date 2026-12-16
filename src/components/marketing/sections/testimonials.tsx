import { Section, SectionHeading } from "@/components/marketing/section";

/** Off until there are real quotes to show. */
const enabled = process.env.NEXT_PUBLIC_SHOW_TESTIMONIALS === "true";

export function Testimonials() {
  if (!enabled) return null;
  return (
    <Section labelledBy="testimonials-title">
      <SectionHeading id="testimonials-title" title="What customers say" />
      <ul className="mt-12 grid gap-6 md:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <li key={item} className="rounded-xl border bg-card p-6">
            <blockquote>[TESTIMONIAL]</blockquote>
            <p className="mt-6 text-sm text-muted-foreground">
              [NAME], [COMPANY]
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

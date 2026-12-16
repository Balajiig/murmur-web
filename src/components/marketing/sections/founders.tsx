import { Section } from "@/components/marketing/section";

export function Founders() {
  return (
    <Section id="founders" labelledBy="founders-title" band>
      <div className="mx-auto grid max-w-4xl items-center gap-8 sm:grid-cols-[12rem_1fr] sm:gap-12">
        <div className="grid aspect-square w-48 place-items-center rounded-xl border bg-card p-4 text-center text-sm text-muted-foreground">
          [FOUNDER PHOTO]
        </div>
        <div>
          <h2
            id="founders-title"
            className="font-display text-3xl leading-tight tracking-display text-balance"
          >
            You will hear from the people building it
          </h2>
          <p className="mt-4 text-lg text-pretty">
            We are building Murmur for teams who have more ideas than hours.
            Every plan includes onboarding support.
          </p>
          <p className="mt-5 font-medium">[NAME]</p>
          <p className="text-sm text-muted-foreground">Founder, Murmur</p>
        </div>
      </div>
    </Section>
  );
}

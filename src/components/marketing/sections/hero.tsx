import { Suspense } from "react";

import { ButtonLink } from "@/components/button-link";
import { Container } from "@/components/marketing/container";
import { Orb } from "@/components/marketing/orb";
import { CalendarPreview } from "@/components/marketing/panels/calendar-preview";
import { site, startHref } from "@/lib/site";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="overflow-x-clip pt-12 pb-16 sm:pb-24"
    >
      <Container>
        <div className="grid items-center gap-4 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <h1
              id="hero-title"
              className="font-display text-5xl leading-none tracking-display sm:text-7xl"
            >
              Move your market{" "}
              <span className="whitespace-nowrap text-primary">as one.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-pretty text-muted-foreground">
              {site.description}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={startHref} size="lg">
                Start free
              </ButtonLink>
              <ButtonLink href="#how" size="lg" variant="outline">
                See how it works
              </ButtonLink>
            </div>
            <p className="mt-5 text-sm text-muted-foreground">
              [TRIAL LENGTH]-day free trial · Cancel anytime · Set up in
              minutes
            </p>
          </div>
          <Orb className="mx-auto w-full max-w-80 sm:max-w-md lg:max-w-none" />
        </div>
        <div className="mt-8 sm:mt-12">
          <Suspense>
            <CalendarPreview />
          </Suspense>
        </div>
      </Container>
    </section>
  );
}

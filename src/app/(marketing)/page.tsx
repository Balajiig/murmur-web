import { Suspense } from "react";

import { Faq } from "@/components/marketing/sections/faq";
import { Features } from "@/components/marketing/sections/features";
import { FinalCta } from "@/components/marketing/sections/final-cta";
import { Founders } from "@/components/marketing/sections/founders";
import { Hero } from "@/components/marketing/sections/hero";
import { HowItWorks } from "@/components/marketing/sections/how-it-works";
import { PlatformsStrip } from "@/components/marketing/sections/platforms-strip";
import { Pricing } from "@/components/marketing/sections/pricing";
import { Story } from "@/components/marketing/sections/story";
import { Testimonials } from "@/components/marketing/sections/testimonials";

// Suspense lets React hydrate each section in its own task, so one long task
// never blocks input. Nothing here suspends, so no fallback is ever shown.
const belowTheFold = [
  PlatformsStrip,
  HowItWorks,
  Features,
  Story,
  Testimonials,
  Pricing,
  Founders,
  Faq,
  FinalCta,
];

export default function HomePage() {
  return (
    <>
      <Hero />
      {belowTheFold.map((SectionComponent, index) => (
        <Suspense key={index}>
          <SectionComponent />
        </Suspense>
      ))}
    </>
  );
}

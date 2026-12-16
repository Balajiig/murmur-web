import { CheckIcon, TrendingUpIcon } from "lucide-react";

import { Section, SectionHeading } from "@/components/marketing/section";
import { PlatformChip } from "@/components/platform-chip";
import { PlatformIcon } from "@/components/platform-icon";
import { platformInfo, platforms, type Platform } from "@/lib/platforms";

const slots: { platform: Platform; time: string }[] = [
  { platform: "linkedin", time: "Tue 9:00" },
  { platform: "instagram", time: "Tue 12:30" },
  { platform: "youtube", time: "Wed 18:00" },
];

const steps = [
  {
    title: "Connect your accounts",
    text: "Link Instagram, LinkedIn and YouTube with each platform's own sign-in.",
    panel: (
      <ul className="space-y-2.5">
        {platforms.map((platform) => (
          <li key={platform} className="flex items-center gap-2">
            <span
              className="contents"
              style={{ color: platformInfo[platform].color }}
            >
              <PlatformIcon platform={platform} />
            </span>
            {platformInfo[platform].label}
            <CheckIcon className="ml-auto size-4 text-muted-foreground" />
          </li>
        ))}
      </ul>
    ),
  },
  {
    title: "Create once",
    text: "Write the idea, add your media, and pick where it should go.",
    panel: (
      <div className="space-y-2.5">
        <p className="rounded-lg bg-muted p-2.5">
          Five things we learned shipping every week
          <span className="ml-0.5 inline-block h-4 w-px translate-y-0.5 bg-primary" />
        </p>
        <div className="flex gap-2">
          <span className="h-9 flex-1 rounded-lg bg-accent" />
          <span className="h-9 flex-1 rounded-lg bg-muted" />
          <span className="h-9 flex-1 rounded-lg bg-muted" />
        </div>
      </div>
    ),
  },
  {
    title: "Murmur adapts and schedules",
    text: "Each platform gets its own version, in its own slot on the calendar.",
    panel: (
      <ul className="space-y-2">
        {slots.map(({ platform, time }) => (
          <li key={platform}>
            <PlatformChip platform={platform} className="w-full py-1.5">
              {time}
            </PlatformChip>
          </li>
        ))}
      </ul>
    ),
  },
  {
    title: "Learn and change direction",
    text: "See what is working, then shift the next posts toward it.",
    panel: (
      <div>
        <div className="flex h-16 items-end gap-2">
          {[38, 52, 46, 70, 92].map((height) => (
            <span
              key={height}
              className="flex-1 rounded-t-[4px] bg-primary"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
        <p className="mt-2.5 flex items-center gap-1.5">
          <TrendingUpIcon className="size-4" /> More of this
        </p>
      </div>
    ),
  },
];

export function HowItWorks() {
  return (
    <Section id="how" labelledBy="how-title">
      <SectionHeading
        id="how-title"
        title="From one idea to three platforms"
        intro="Four steps, and the last one feeds the first."
      />
      <ol className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.title} className="flex flex-col">
            <div aria-hidden className="flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-hover text-sm font-semibold text-white">
                {index + 1}
              </span>
              <span className="h-px flex-1 bg-border" />
            </div>
            <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
            <p className="mt-2 mb-5 text-muted-foreground">{step.text}</p>
            <div
              aria-hidden
              className="mt-auto flex h-36 flex-col justify-center rounded-xl border bg-card p-4 text-sm"
            >
              {step.panel}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

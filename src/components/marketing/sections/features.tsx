import { CheckIcon } from "lucide-react";
import { Suspense } from "react";

import { AdaptPanel } from "@/components/marketing/panels/adapt-panel";
import { ExampleNote } from "@/components/marketing/panels/browser-frame";
import { EngagementPanel } from "@/components/marketing/panels/engagement-panel";
import { FlowPanel } from "@/components/marketing/panels/flow-panel";
import { MonthGrid } from "@/components/marketing/panels/month-grid";
import { ReplyPanel } from "@/components/marketing/panels/reply-panel";
import { Section, SectionHeading } from "@/components/marketing/section";
import { PlatformChip } from "@/components/platform-chip";
import { platforms } from "@/lib/platforms";
import { cn } from "@/lib/utils";

const features = [
  {
    title: "One calendar for every channel",
    text: "See the whole month at a glance, across every platform. Move a post and its slot moves with it.",
    points: [
      "Month, week and list views",
      "Drag a post to reschedule it",
      "Filter by platform and spot the gaps",
    ],
    panel: (
      <figure className="rounded-xl border bg-card p-4">
        <figcaption className="flex flex-wrap gap-1.5 pb-3">
          <span className="sr-only">Example month with posts for </span>
          {platforms.map((platform) => (
            <PlatformChip key={platform} platform={platform} />
          ))}
        </figcaption>
        <div aria-hidden>
          <MonthGrid compact />
        </div>
        <ExampleNote className="mt-3" />
      </figure>
    ),
  },
  {
    title: "Write once, adapt everywhere",
    text: "Start from one caption. Murmur shapes a version for each platform, and you keep the final say. Try it: edit the caption.",
    points: [
      "A separate, editable version per platform",
      "Live character counts against each limit",
      "AI variations when you want a fresh angle",
    ],
    panel: <AdaptPanel />,
  },
  {
    title: "Automations that act on results",
    text: "Build the follow-up before you publish. A flow waits, checks how the post is doing, and takes the next step.",
    points: [
      "Triggers, waits, conditions and actions",
      "Templates for launches and repeat winners",
      "Checked for gaps before it goes live",
    ],
    panel: <FlowPanel />,
  },
  {
    title: "Replies that still sound like you",
    text: "Murmur drafts answers to comments on your own posts, using rules you write. You approve them, edit them or skip them.",
    points: [
      "Review first is the default",
      "Hourly limits and natural delays",
      "Only ever on your own posts",
    ],
    panel: <ReplyPanel />,
  },
  {
    title: "Analytics that steer",
    text: "See which platform and which idea is pulling ahead, then put the next post where it counts.",
    points: [
      "Engagement side by side by platform",
      "Clear suggestions, not just charts",
      "Results feed back into your flows",
    ],
    panel: <EngagementPanel />,
  },
];

export function Features() {
  return (
    <Section id="features" labelledBy="features-title" band>
      <SectionHeading
        id="features-title"
        title="Everything moves together"
        intro="Planning, publishing, replies and results in one place."
      />
      <div className="mt-14 space-y-20 sm:space-y-28">
        {features.map((feature, index) => (
          <article
            key={feature.title}
            className="defer-render grid items-center gap-8 lg:grid-cols-2 lg:gap-16"
          >
            <div className={cn(index % 2 === 1 && "lg:order-2")}>
              <h3 className="font-display text-2xl leading-tight tracking-display text-balance sm:text-3xl">
                {feature.title}
              </h3>
              <p className="mt-4 text-lg text-pretty text-muted-foreground">
                {feature.text}
              </p>
              <ul className="mt-6 space-y-3">
                {feature.points.map((point) => (
                  <li key={point} className="flex gap-3">
                    <CheckIcon
                      aria-hidden
                      className="mt-1 size-4 shrink-0 text-primary"
                    />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
            <div className="min-w-0">
              <Suspense>{feature.panel}</Suspense>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}

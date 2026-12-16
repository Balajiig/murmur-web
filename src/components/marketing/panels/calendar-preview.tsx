import {
  CalendarDaysIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  LayoutDashboardIcon,
  MessageCircleIcon,
  PenLineIcon,
  PlugIcon,
  WorkflowIcon,
} from "lucide-react";

import {
  BrowserFrame,
  ExampleNote,
} from "@/components/marketing/panels/browser-frame";
import { MonthGrid } from "@/components/marketing/panels/month-grid";
import { PlatformChip } from "@/components/platform-chip";
import { platforms } from "@/lib/platforms";
import { cn } from "@/lib/utils";

const menu = [
  { label: "Overview", icon: LayoutDashboardIcon },
  { label: "Calendar", icon: CalendarDaysIcon },
  { label: "Compose", icon: PenLineIcon },
  { label: "GTM flows", icon: WorkflowIcon },
  { label: "Auto-comments", icon: MessageCircleIcon },
  { label: "Connections", icon: PlugIcon },
];

export function CalendarPreview() {
  return (
    <figure>
      <figcaption className="sr-only">
        Preview of the Murmur calendar: a month of example posts for Instagram,
        LinkedIn and YouTube.
      </figcaption>
      <div aria-hidden>
        <BrowserFrame>
          <div className="flex">
            <div className="hidden w-48 shrink-0 border-r p-3 lg:block">
              {menu.map(({ label, icon: Icon }) => (
                <div
                  key={label}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted-foreground",
                    label === "Calendar" &&
                      "bg-accent font-medium text-accent-foreground",
                  )}
                >
                  <Icon className="size-4" />
                  {label}
                </div>
              ))}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b p-3 sm:p-4">
                <div className="flex items-center gap-2 font-semibold">
                  <ChevronLeftIcon className="size-4 text-muted-foreground" />
                  March 2027
                  <ChevronRightIcon className="size-4 text-muted-foreground" />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {platforms.map((platform) => (
                    <PlatformChip key={platform} platform={platform} />
                  ))}
                </div>
              </div>
              <MonthGrid />
            </div>
          </div>
        </BrowserFrame>
      </div>
      <ExampleNote className="mt-3 text-center" />
    </figure>
  );
}

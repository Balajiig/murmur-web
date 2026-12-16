import { PlatformChip } from "@/components/platform-chip";
import { platformInfo, type Platform } from "@/lib/platforms";
import { cn } from "@/lib/utils";

interface Entry {
  day: number;
  title: string;
  platform: Platform;
}

// March 2027 starts on a Monday, so the grid needs no leading blanks.
const entries: Entry[] = [
  { day: 2, title: "Launch teaser", platform: "instagram" },
  { day: 2, title: "Why we built", platform: "linkedin" },
  { day: 4, title: "Product tour", platform: "youtube" },
  { day: 8, title: "Customer Q&A", platform: "linkedin" },
  { day: 10, title: "Studio day", platform: "instagram" },
  { day: 11, title: "Three lessons", platform: "linkedin" },
  { day: 12, title: "Founder Q&A", platform: "youtube" },
  { day: 16, title: "Five tips", platform: "instagram" },
  { day: 18, title: "Hiring note", platform: "linkedin" },
  { day: 18, title: "Tips in depth", platform: "youtube" },
  { day: 23, title: "Offer week", platform: "instagram" },
  { day: 23, title: "Offer week", platform: "linkedin" },
  { day: 25, title: "Offer guide", platform: "youtube" },
  { day: 30, title: "Month recap", platform: "linkedin" },
];

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const cells = Array.from({ length: 35 }, (_, i) => (i < 31 ? i + 1 : null));

/** A month of example posts. `compact` shows dots in place of titles. */
export function MonthGrid({ compact = false }: { compact?: boolean }) {
  return (
    <div className="grid grid-cols-7 text-left">
      {weekdays.map((day) => (
        <div
          key={day}
          className="border-b px-1 py-2 text-center text-xs font-medium text-muted-foreground sm:px-2"
        >
          {day}
        </div>
      ))}
      {cells.map((day, index) => {
        const posts = entries.filter((entry) => entry.day === day);
        return (
          <div
            key={index}
            className={cn(
              "min-w-0 space-y-1 border-border p-1 not-nth-[7n]:border-r",
              compact ? "h-14 sm:h-16" : "h-16 sm:h-24 sm:p-2",
              index < 28 && "border-b",
              day === null && "bg-muted/60",
            )}
          >
            <span className="block text-xs text-muted-foreground">{day}</span>
            {!compact &&
              posts.map((post) => (
                <PlatformChip
                  key={post.platform}
                  platform={post.platform}
                  className="hidden w-full lg:flex"
                >
                  {post.title}
                </PlatformChip>
              ))}
            <span className={cn("flex gap-1", !compact && "lg:hidden")}>
              {posts.map((post) => (
                <span
                  key={post.platform}
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: platformInfo[post.platform].color }}
                />
              ))}
            </span>
          </div>
        );
      })}
    </div>
  );
}

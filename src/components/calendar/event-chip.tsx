import type { CalendarItem } from "@/components/calendar/filter";
import { PlatformIcon } from "@/components/platform-icon";
import { StatusDot } from "@/components/post-status-badge";
import { platformInfo, type Platform } from "@/lib/platforms";
import { statusInfo } from "@/lib/post-status";
import { cn } from "@/lib/utils";

const tints: Record<Platform, string> = {
  instagram: "bg-instagram/12 hover:bg-instagram/20",
  linkedin: "bg-linkedin/12 hover:bg-linkedin/20",
  youtube: "bg-youtube/12 hover:bg-youtube/20",
};

interface EventChipProps {
  item: CalendarItem;
  time: string;
  /** The list has room for the status in words, a phone's month for icons only. */
  size: "narrow" | "normal" | "roomy";
}

export function EventChip({ item, time, size }: EventChipProps) {
  const { platform, status } = item.variant;
  const { label, color } = platformInfo[platform];
  return (
    <span
      title={`${label}, ${statusInfo[status].label}: ${item.title}`}
      className={cn(
        "flex w-full min-w-0 items-center gap-1.5 overflow-hidden rounded-md px-1.5 py-1 text-xs font-medium text-foreground",
        tints[platform],
        size === "narrow" && "justify-center gap-1 px-0.5",
        size === "roomy" && "gap-2.5 px-3 py-2.5 text-sm",
      )}
    >
      <StatusDot status={status} />
      <span className="contents" style={{ color }}>
        <PlatformIcon platform={platform} className="size-3.5" />
      </span>
      <span className="sr-only">
        {label}, {statusInfo[status].label}.
      </span>
      {size === "narrow" ? (
        <span className="sr-only">
          {time} {item.title}
        </span>
      ) : (
        <>
          <span className="shrink-0 font-normal tabular-nums">{time}</span>
          <span className="min-w-0 flex-1 truncate">{item.title}</span>
        </>
      )}
      {size === "roomy" && (
        <span aria-hidden className="shrink-0 text-xs font-normal max-sm:hidden">
          {statusInfo[status].label}
        </span>
      )}
    </span>
  );
}

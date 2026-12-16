import { PlatformIcon } from "@/components/platform-icon";
import { platformInfo, type Platform } from "@/lib/platforms";
import { cn } from "@/lib/utils";

const tints: Record<Platform, string> = {
  instagram: "bg-instagram/12",
  linkedin: "bg-linkedin/12",
  youtube: "bg-youtube/12",
};

interface PlatformChipProps {
  platform: Platform;
  children?: React.ReactNode;
  className?: string;
}

/** A platform-coloured pill. Text stays dark so it is readable on the tint. */
export function PlatformChip({
  platform,
  children,
  className,
}: PlatformChipProps) {
  const { color, label } = platformInfo[platform];
  return (
    <span
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium",
        tints[platform],
        className,
      )}
    >
      <span className="contents" style={{ color }}>
        <PlatformIcon platform={platform} className="size-3.5" />
      </span>
      <span className="truncate">{children ?? label}</span>
    </span>
  );
}

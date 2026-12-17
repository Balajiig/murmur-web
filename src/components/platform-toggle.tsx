import { PlatformIcon } from "@/components/platform-icon";
import { platformInfo, type Platform } from "@/lib/platforms";
import { cn } from "@/lib/utils";

interface PlatformToggleProps {
  platform: Platform;
  pressed: boolean;
  onClick: () => void;
  disabled?: boolean;
}

export function PlatformToggle({
  platform,
  pressed,
  onClick,
  disabled,
}: PlatformToggleProps) {
  const { label, color } = platformInfo[platform];
  return (
    <button
      type="button"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60",
        pressed
          ? "border-foreground bg-accent"
          : "border-border text-muted-foreground hover:bg-accent",
      )}
    >
      <span className="contents" style={{ color: pressed ? color : undefined }}>
        <PlatformIcon platform={platform} />
      </span>
      {label}
    </button>
  );
}

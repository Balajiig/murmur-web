import type { Platform } from "@/lib/platforms";
import { cn } from "@/lib/utils";

const shapes: Record<Platform, React.ReactNode> = {
  instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.2" cy="6.8" r=".6" fill="currentColor" strokeWidth="1" />
    </g>
  ),
  linkedin: (
    <>
      <rect x="2.5" y="2.5" width="19" height="19" rx="3.5" fill="currentColor" />
      <g fill="none" stroke="#fff" strokeWidth="2.3">
        <path d="M7.2 10.2v7.2M11.2 17.4v-7.2M11.2 14c0-2.2 1.2-3.2 2.9-3.2s2.6 1.1 2.6 3v3.6" />
      </g>
      <circle cx="7.2" cy="7" r="1.45" fill="#fff" />
    </>
  ),
  youtube: (
    <>
      <rect x="1.5" y="5" width="21" height="14" rx="4.2" fill="currentColor" />
      <path d="m10 8.9 5.2 3.1-5.2 3.1z" fill="#fff" />
    </>
  ),
};

export function PlatformIcon({
  platform,
  className,
}: {
  platform: Platform;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={cn("size-4 shrink-0", className)}
    >
      {shapes[platform]}
    </svg>
  );
}

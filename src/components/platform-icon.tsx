import type { AccountPlatform } from "@/lib/accounts";
import { cn } from "@/lib/utils";

const shapes: Record<AccountPlatform, React.ReactNode> = {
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
  facebook: (
    <>
      <circle cx="12" cy="12" r="10" fill="currentColor" />
      <path
        d="M13.4 21.9v-7h2.3l.4-2.8h-2.7v-1.8c0-.8.3-1.4 1.4-1.4h1.4V6.4a17 17 0 0 0-2.1-.1c-2.1 0-3.5 1.3-3.5 3.6v2.2H8.3v2.8h2.3v7"
        fill="#fff"
      />
    </>
  ),
  threads: (
    <path
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      d="M17.4 7.2C16.2 4.9 14.3 3.8 12 3.8 7.4 3.8 5 7.3 5 12s2.4 8.2 7 8.2c3.5 0 6-2 6-4.9 0-2.6-2-4.1-5.1-4.1-2.4 0-3.8 1.2-3.8 2.7s1.2 2.6 3 2.6c2.6 0 3.9-2 3.9-5.3 0-1.5-.2-2.6-.7-3.4"
    />
  ),
  x: (
    <path
      fill="currentColor"
      d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L1.9 3h6.3l4.4 5.9zm-1.1 16.2h1.7L7.3 4.7H5.5z"
    />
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
  platform: AccountPlatform;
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

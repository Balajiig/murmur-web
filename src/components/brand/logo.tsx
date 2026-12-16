import Image from "next/image";

import { BRAND_ASSETS_READY } from "@/lib/site";
import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  if (BRAND_ASSETS_READY) {
    return (
      <Image
        src="/brand/murmur-mark.png"
        alt=""
        width={64}
        height={64}
        className={cn("size-7", className)}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-7 shrink-0 rounded-full bg-[radial-gradient(circle_at_32%_28%,#ffc9a8_0%,var(--glow)_42%,var(--primary-strong)_100%)]",
        className,
      )}
    />
  );
}

/** The orb with the wordmark. Wrap it in a link that names its destination. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <BrandMark />
      <span className="font-display text-xl leading-none tracking-display">
        murmur
      </span>
    </span>
  );
}

import Image from "next/image";

import { BRAND_ASSETS_READY } from "@/lib/site";
import { cn } from "@/lib/utils";

/** The flock orb on its own. Decorative: name the link or heading around it. */
export function BrandMark({ className }: { className?: string }) {
  if (BRAND_ASSETS_READY) {
    return (
      <Image
        src="/brand/murmur-mark.png"
        alt=""
        width={1024}
        height={1024}
        sizes="64px"
        className={cn("size-9", className)}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-7 shrink-0 rounded-full bg-[radial-gradient(circle_at_32%_28%,var(--accent)_0%,var(--primary)_42%,var(--primary-hover)_100%)]",
        className,
      )}
    />
  );
}

interface LogoProps {
  /** "white" is for dark backgrounds. */
  tone?: "default" | "white";
  className?: string;
}

/** The orb with the wordmark. Wrap it in a link that names its destination. */
export function Logo({ tone = "default", className }: LogoProps) {
  if (BRAND_ASSETS_READY) {
    // The artwork has clear space around it (221 of 1600 px on the left), so a
    // negative margin lines the orb up with the content edge.
    return (
      <Image
        src={
          tone === "white"
            ? "/brand/murmur-logo-white.png"
            : "/brand/murmur-logo.png"
        }
        alt=""
        loading="eager"
        width={1600}
        height={480}
        sizes="214px"
        className={cn(
          "-ml-[22px] h-12 w-40 max-w-none sm:-ml-[29px] sm:h-16 sm:w-[214px]",
          className,
        )}
      />
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <BrandMark />
      <span className="font-display text-xl leading-none tracking-display">
        murmur
      </span>
    </span>
  );
}

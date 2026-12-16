import Image from "next/image";

import { Flock } from "@/components/marketing/flock";
import { cn } from "@/lib/utils";

/** The brand mark in a soft glow, with the moving flock around it. */
export function Orb({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("relative aspect-square", className)}>
      <div className="absolute inset-[16%] rounded-full bg-[radial-gradient(circle,var(--primary)_0%,transparent_68%)] opacity-45 blur-3xl" />
      <Image
        src="/brand/murmur-mark.svg"
        alt=""
        width={400}
        height={400}
        unoptimized
        loading="eager"
        className="absolute inset-[9%] size-[82%]"
      />
      <Flock className="absolute inset-0 size-full text-primary" />
    </div>
  );
}

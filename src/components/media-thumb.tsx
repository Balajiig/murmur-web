import { PlayIcon } from "lucide-react";
import Image from "next/image";

import type { Schema } from "@/lib/api/types";
import { cn } from "@/lib/utils";

interface MediaThumbProps {
  media: Schema<"Media">;
  className?: string;
}

/** Fills its box with the image, or the first frame of the video. */
export function MediaThumb({ media, className }: MediaThumbProps) {
  return (
    <span
      className={cn(
        "relative block overflow-hidden bg-border",
        media.type === "video" && "bg-foreground",
        className,
      )}
    >
      {media.type === "image" ? (
        <Image src={media.url} alt="" fill unoptimized className="object-cover" />
      ) : (
        <>
          <video
            src={media.url}
            muted
            playsInline
            preload="metadata"
            className="absolute inset-0 size-full object-cover"
          />
          <PlayIcon
            aria-label="Video"
            className="absolute inset-0 m-auto size-6 fill-white text-white"
          />
        </>
      )}
    </span>
  );
}

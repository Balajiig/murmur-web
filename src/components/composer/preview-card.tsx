import { MediaThumb } from "@/components/media-thumb";
import { PlatformIcon } from "@/components/platform-icon";
import type { ComposerMedia } from "@/lib/composer/values";
import { platformInfo, type Platform } from "@/lib/platforms";
import { cn } from "@/lib/utils";

interface PreviewCardProps {
  platform: Platform;
  accountName: string;
  title: string;
  caption: string;
  media: ComposerMedia[];
}

/** How much of the caption each feed shows before "more". Approximate. */
const visibleLines: Record<Platform, string> = {
  instagram: "line-clamp-2",
  linkedin: "line-clamp-3",
  youtube: "line-clamp-2",
};

export function PreviewCard({
  platform,
  accountName,
  title,
  caption,
  media,
}: PreviewCardProps) {
  const { label, color } = platformInfo[platform];
  const [first] = media;

  const author = (
    <div className="flex items-center gap-2.5 p-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-sm font-semibold">
        {accountName.replace(/^@/, "").charAt(0).toUpperCase() || "?"}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{accountName}</p>
        <p className="text-xs text-muted-foreground">
          {platform === "youtube" ? "Channel" : "Just now"}
        </p>
      </div>
      <span className="contents" style={{ color }}>
        <PlatformIcon platform={platform} className="size-5" />
      </span>
    </div>
  );

  const picture = first ? (
    <div className="relative">
      <MediaThumb
        media={first}
        className={cn(
          "w-full",
          platform === "youtube" ? "aspect-video" : "aspect-square",
        )}
      />
      {media.length > 1 && (
        <span className="absolute top-3 right-3 rounded-full bg-foreground/80 px-2.5 py-1 text-xs text-background">
          1/{media.length}
        </span>
      )}
    </div>
  ) : (
    platform !== "linkedin" && (
      <div
        className={cn(
          "grid place-items-center border-y border-dashed p-6 text-center text-sm text-muted-foreground",
          platform === "youtube" ? "aspect-video" : "aspect-square",
        )}
      >
        {platform === "youtube"
          ? "Add a video to see it here"
          : "Add an image or video to see it here"}
      </div>
    )
  );

  const text = (
    <p
      className={cn(
        "px-3 text-sm break-words whitespace-pre-line",
        visibleLines[platform],
        !caption && "text-muted-foreground",
      )}
    >
      {caption || "Your caption appears here."}
    </p>
  );

  return (
    <figure aria-label={`${label} preview`}>
      <div className="overflow-hidden rounded-xl border bg-card pb-3">
        {platform === "youtube" ? (
          <>
            {picture}
            <p
              className={cn(
                "px-3 pt-3 font-semibold break-words",
                !title && "text-muted-foreground",
              )}
            >
              {title || "Your video title"}
            </p>
            {author}
            {text}
          </>
        ) : platform === "linkedin" ? (
          <>
            {author}
            {text}
            {picture && <div className="mt-3">{picture}</div>}
          </>
        ) : (
          <>
            {author}
            {picture}
            <div className="mt-3">{text}</div>
          </>
        )}
      </div>
      <figcaption className="mt-2 text-xs text-muted-foreground">
        A close guess at the {label} feed, not an exact copy.
      </figcaption>
    </figure>
  );
}

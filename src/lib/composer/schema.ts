import { z } from "zod";

import type { Schema } from "@/lib/api/types";
import {
  editablePlatforms,
  resolveVariant,
  type ComposerMedia,
  type ComposerValues,
} from "@/lib/composer/values";
import {
  platformInfo,
  platforms,
  type Platform,
  type PlatformLimits,
} from "@/lib/platforms";
import { fromSlot } from "@/lib/zoned-time";

const slot = z.object({ date: z.string(), time: z.string() });

const media = z.object({
  url: z.string(),
  type: z.enum(["image", "video"]),
  width: z.number().optional(),
  height: z.number().optional(),
  duration_s: z.number().optional(),
  mime: z.string().optional(),
  size_mb: z.number().optional(),
});

const variant = z.object({
  enabled: z.boolean(),
  id: z.string().optional(),
  status: z
    .enum([
      "draft",
      "pending_approval",
      "scheduled",
      "publishing",
      "published",
      "failed",
    ])
    .optional(),
  account_id: z.string(),
  title: z.string(),
  caption: z.string().nullable(),
  media: z.array(media).nullable(),
  slot: slot.nullable(),
});

const shape = z.object({
  intent: z.enum(["draft", "schedule", "publish"]),
  title: z.string().trim().min(1, "Give the post a title"),
  campaign_id: z.string(),
  caption: z.string(),
  media: z.array(media),
  slot,
  variants: z.object({
    instagram: variant,
    linkedin: variant,
    youtube: variant,
  }),
});

const typeNames: Record<string, string> = {
  "image/jpeg": "JPEG",
  "image/png": "PNG",
  "video/mp4": "MP4",
  "video/quicktime": "MOV",
};

const listOf = new Intl.ListFormat("en", { type: "disjunction" });

const duration = (seconds: number) =>
  seconds < 60 ? `${seconds} seconds` : `${Math.floor(seconds / 60)} minutes`;

/** The first thing the platform would refuse about these files, if any. */
export function checkMedia(
  files: ComposerMedia[],
  platform: Platform,
  limits: PlatformLimits["media"],
): string | null {
  const { label } = platformInfo[platform];
  const videoOnly = limits.types.every((type) => type.startsWith("video/"));
  if (files.length < limits.min_count) {
    return videoOnly
      ? `${label} needs a video`
      : `${label} needs at least one image or video`;
  }
  if (files.length > limits.max_count) {
    return limits.max_count === 1
      ? `${label} takes one ${videoOnly ? "video" : "file"} per post`
      : `${label} takes up to ${limits.max_count} files per post`;
  }
  for (const file of files) {
    const allowed = file.mime
      ? limits.types.includes(file.mime)
      : limits.types.some((type) => type.startsWith(file.type));
    if (!allowed) {
      const names = limits.types.map((type) => typeNames[type] ?? type);
      return `${label} only takes ${listOf.format(names)} files`;
    }
    const maxSize =
      file.type === "image" ? limits.image_max_mb : limits.video_max_mb;
    if (maxSize !== null && (file.size_mb ?? 0) > maxSize) {
      return `${label} takes ${file.type}s up to ${maxSize} MB`;
    }
    if (file.type === "video" && file.duration_s !== undefined) {
      if (limits.video_min_s !== null && file.duration_s < limits.video_min_s) {
        return `${label} videos must last at least ${duration(limits.video_min_s)}`;
      }
      if (limits.video_max_s !== null && file.duration_s > limits.video_max_s) {
        return `${label} videos can last up to ${duration(limits.video_max_s)}`;
      }
    }
    // Feed images have a fixed range of shapes. Vertical video is fine.
    if (file.type === "image" && file.width && file.height) {
      const ratio = file.width / file.height;
      // Allows for rounding, such as 1080 by 1349.
      if (limits.min_ratio !== null && ratio < limits.min_ratio - 0.01) {
        return `This image is too tall for ${label}`;
      }
      if (limits.max_ratio !== null && ratio > limits.max_ratio + 0.01) {
        return `This image is too wide for ${label}`;
      }
    }
  }
  return null;
}

interface Rules {
  limits: Record<Platform, PlatformLimits>;
  accounts: Schema<"Connection">[];
  timeZone: string;
  /** Read when the form is checked, so a form left open stays honest. */
  now?: () => number;
}

/**
 * A draft only needs a title. Scheduling and publishing also check each
 * platform's own limits.
 */
export function composerSchema({
  limits,
  accounts,
  timeZone,
  now = Date.now,
}: Rules) {
  return shape.superRefine((values: ComposerValues, context) => {
    const fail = (path: (string | number)[], message: string) =>
      context.addIssue({ code: "custom", path, message });

    if (!platforms.some((platform) => values.variants[platform].enabled)) {
      fail(["variants"], "Choose at least one platform");
    }
    if (values.intent === "draft") return;

    for (const platform of editablePlatforms(values)) {
      const { label } = platformInfo[platform];
      const { max_caption, max_title, media: mediaLimits } = limits[platform];
      const current = resolveVariant(values, platform);
      const at = (field: string) => ["variants", platform, field];

      const account = accounts.find(({ id }) => id === current.account_id);
      if (!account) {
        fail(at("account_id"), `Connect a ${label} account first`);
      } else if (values.intent === "publish" && account.status === "expired") {
        fail(at("account_id"), `Reconnect ${account.account_name} first`);
      }

      if (max_title !== null) {
        const title = current.title.trim();
        if (!title) fail(at("title"), `${label} needs a title`);
        else if (title.length > max_title) {
          fail(at("title"), `Keep the title to ${max_title} characters`);
        }
      }

      if (current.caption.length > max_caption) {
        const extra = current.caption.length - max_caption;
        fail(
          at("caption"),
          `Too long for ${label} by ${extra} ${extra === 1 ? "character" : "characters"}`,
        );
      } else if (!current.caption.trim() && current.media.length === 0) {
        fail(at("caption"), "Write a caption or add media");
      }

      const mediaProblem = checkMedia(current.media, platform, mediaLimits);
      if (mediaProblem) fail(at("media"), mediaProblem);

      if (values.intent === "schedule") {
        const instant = fromSlot(current.slot, timeZone);
        if (!instant) fail(at("slot"), "Choose a date and time");
        else if (new Date(instant).getTime() <= now()) {
          fail(at("slot"), "Choose a time in the future");
        }
      }
    }
  });
}

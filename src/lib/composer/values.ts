import type { Schema } from "@/lib/api/types";
import { platforms, type Platform } from "@/lib/platforms";
import { isLocked, type PostStatus } from "@/lib/post-status";
import { fromSlot, toSlot, type Slot } from "@/lib/zoned-time";

/** What the API keeps, plus what only the browser knows about a new file. */
export type ComposerMedia = Schema<"Media"> & {
  mime?: string;
  size_mb?: number;
};

/** Null means "same as the main post". */
export interface VariantValues {
  enabled: boolean;
  id?: string;
  status?: PostStatus;
  account_id: string;
  title: string;
  caption: string | null;
  media: ComposerMedia[] | null;
  slot: Slot | null;
}

export type Intent = "draft" | "schedule" | "publish";

export interface ComposerValues {
  intent: Intent;
  title: string;
  campaign_id: string;
  caption: string;
  media: ComposerMedia[];
  slot: Slot;
  variants: Record<Platform, VariantValues>;
}

/** A platform's version with everything it shares with the main post filled in. */
export function resolveVariant(values: ComposerValues, platform: Platform) {
  const variant = values.variants[platform];
  return {
    ...variant,
    caption: variant.caption ?? values.caption,
    media: variant.media ?? values.media,
    slot: variant.slot ?? values.slot,
  };
}

/** The platforms this form can still change. */
export const editablePlatforms = ({ variants }: ComposerValues) =>
  platforms.filter((platform) => {
    const { enabled, status } = variants[platform];
    return enabled && !(status && isLocked(status));
  });

type Accounts = Schema<"Connection">[];

const accountFor = (platform: Platform, accounts: Accounts) =>
  accounts.find((account) => account.platform === platform)?.id ?? "";

export function newValues(slot: Slot, accounts: Accounts): ComposerValues {
  const blank = (platform: Platform): VariantValues => ({
    enabled: accounts.some(
      (account) =>
        account.platform === platform && account.status === "connected",
    ),
    account_id: accountFor(platform, accounts),
    title: "",
    caption: null,
    media: null,
    slot: null,
  });
  return {
    intent: "draft",
    title: "",
    campaign_id: "",
    caption: "",
    media: [],
    slot,
    variants: {
      instagram: blank("instagram"),
      linkedin: blank("linkedin"),
      youtube: blank("youtube"),
    },
  };
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Opens a saved post. Versions equal to the main post keep following it. */
export function valuesFromPost(
  post: Schema<"Post">,
  timeZone: string,
  accounts: Accounts,
): ComposerValues {
  const [first] = post.variants;
  const slot = toSlot(first?.scheduled_at ?? new Date(), timeZone);
  const caption = post.base_caption ?? first?.caption ?? "";
  const media = first?.media ?? [];
  const values = newValues(slot, accounts);
  for (const platform of platforms) {
    values.variants[platform].enabled = false;
  }
  for (const variant of post.variants) {
    const own = toSlot(variant.scheduled_at, timeZone);
    values.variants[variant.platform] = {
      enabled: true,
      id: variant.id,
      status: variant.status,
      account_id: variant.account_id,
      title: variant.title ?? "",
      caption: variant.caption === caption ? null : variant.caption,
      media: same(variant.media, media) ? null : variant.media,
      slot: same(own, slot) ? null : own,
    };
  }
  return {
    ...values,
    title: post.title,
    campaign_id: post.campaign_id ?? "",
    caption,
    media,
  };
}

type VariantInput = Schema<"VariantInput">;

/**
 * Builds the request. `statusOf` decides each version's status. `at` replaces
 * every time, for publishing now.
 */
export function toRequest(
  values: ComposerValues,
  timeZone: string,
  statusOf: (variant: VariantValues) => VariantInput["status"],
  at?: string,
): Schema<"PostCreate"> {
  return {
    title: values.title.trim(),
    ...(values.campaign_id && { campaign_id: values.campaign_id }),
    base_caption: values.caption,
    variants: editablePlatforms(values).map((platform): VariantInput => {
      const variant = resolveVariant(values, platform);
      return {
        ...(variant.id && { id: variant.id }),
        platform,
        account_id: variant.account_id,
        caption: variant.caption,
        ...(platform === "youtube" && { title: variant.title.trim() }),
        media: variant.media.map(
          ({ url, type, width, height, duration_s }) => ({
            url,
            type,
            width,
            height,
            duration_s,
          }),
        ),
        scheduled_at:
          at ?? fromSlot(variant.slot, timeZone) ?? new Date().toISOString(),
        status: statusOf(values.variants[platform]),
      };
    }),
  };
}

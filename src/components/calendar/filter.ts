import type { Schema } from "@/lib/api/types";
import { platforms, type Platform } from "@/lib/platforms";
import type { PostStatus } from "@/lib/post-status";

export interface CalendarFilter {
  platforms: Platform[];
  /** Empty means any. */
  account: string;
  campaign: string;
  status: PostStatus | "";
}

export const noFilter: CalendarFilter = {
  platforms: [...platforms],
  account: "",
  campaign: "",
  status: "",
};

export const isFiltered = (filter: CalendarFilter) =>
  filter.platforms.length < platforms.length ||
  Boolean(filter.account || filter.campaign || filter.status);

export interface CalendarItem {
  postId: string;
  title: string;
  variant: Schema<"PostVariant">;
}

/**
 * One item per version. The API filters by everything except the account, which
 * it has no parameter for.
 */
export function toItems(
  posts: Schema<"Post">[],
  { platforms: shown, account }: CalendarFilter,
): CalendarItem[] {
  return posts.flatMap((post) =>
    post.variants
      .filter(
        (variant) =>
          shown.includes(variant.platform) &&
          (!account || variant.account_id === account),
      )
      .map((variant) => ({ postId: post.id, title: post.title, variant })),
  );
}

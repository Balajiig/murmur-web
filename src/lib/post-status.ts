import type { Schema } from "@/lib/api/types";

export type PostStatus = Schema<"PostStatus">;

export const postStatuses = [
  "draft",
  "pending_approval",
  "scheduled",
  "publishing",
  "published",
  "failed",
] as const satisfies readonly PostStatus[];

export const statusInfo: Record<PostStatus, { label: string; dot: string }> = {
  draft: { label: "Draft", dot: "bg-[#8a8a8a]" },
  pending_approval: {
    label: "Needs approval",
    dot: "border-2 border-primary bg-background",
  },
  scheduled: { label: "Scheduled", dot: "bg-primary" },
  publishing: {
    label: "Publishing",
    dot: "bg-primary motion-safe:animate-pulse",
  },
  published: { label: "Published", dot: "bg-[#2f8a4c]" },
  failed: { label: "Failed", dot: "bg-destructive" },
};

/** Once a post is on its way to the platform, Murmur can no longer change it. */
export const isLocked = (status: PostStatus) =>
  status === "publishing" || status === "published";

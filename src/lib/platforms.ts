import type { Schema } from "@/lib/api/types";

export const platforms = ["instagram", "linkedin", "youtube"] as const;

export type Platform = (typeof platforms)[number];
export type PlatformLimits = Schema<"PlatformLimits">;

interface PlatformInfo {
  label: string;
  /** CSS colour token from globals.css. */
  color: string;
  /** Longest caption, or video description, the platform accepts. */
  maxCaption: number;
}

export const platformInfo: Record<Platform, PlatformInfo> = {
  instagram: {
    label: "Instagram",
    color: "var(--instagram)",
    maxCaption: 2200,
  },
  linkedin: { label: "LinkedIn", color: "var(--linkedin)", maxCaption: 3000 },
  youtube: { label: "YouTube", color: "var(--youtube)", maxCaption: 5000 },
};

/**
 * Used until GET /platforms/limits answers. The backend has the last word, so
 * confirm these there against each platform's current API documentation.
 */
export const defaultLimits: Record<Platform, PlatformLimits> = {
  instagram: {
    platform: "instagram",
    max_caption: platformInfo.instagram.maxCaption,
    max_title: null,
    media: {
      types: ["image/jpeg", "video/mp4", "video/quicktime"],
      min_count: 1,
      max_count: 10,
      image_max_mb: 8,
      video_max_mb: 300,
      video_min_s: 3,
      video_max_s: 900,
      min_ratio: 0.8,
      max_ratio: 1.91,
    },
  },
  linkedin: {
    platform: "linkedin",
    max_caption: platformInfo.linkedin.maxCaption,
    max_title: null,
    media: {
      types: ["image/jpeg", "image/png", "video/mp4"],
      min_count: 0,
      max_count: 20,
      image_max_mb: null,
      video_max_mb: 500,
      video_min_s: 3,
      video_max_s: 1800,
      min_ratio: null,
      max_ratio: null,
    },
  },
  youtube: {
    platform: "youtube",
    max_caption: platformInfo.youtube.maxCaption,
    max_title: 100,
    media: {
      types: ["video/mp4", "video/quicktime"],
      min_count: 1,
      max_count: 1,
      image_max_mb: null,
      video_max_mb: null,
      video_min_s: null,
      video_max_s: null,
      min_ratio: null,
      max_ratio: null,
    },
  },
};

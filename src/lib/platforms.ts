export const platforms = ["instagram", "linkedin", "youtube"] as const;

export type Platform = (typeof platforms)[number];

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

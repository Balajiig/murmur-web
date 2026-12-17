import type { Schema } from "@/lib/api/types";

/** Every platform an account can be connected from, in the order shown. */
export const accountPlatforms = [
  "instagram",
  "facebook",
  "threads",
  "youtube",
  "linkedin",
  "x",
] as const satisfies readonly Schema<"ConnectionPlatform">[];

export type AccountPlatform = (typeof accountPlatforms)[number];

/** Which privacy policy section covers the platform. */
export type PolicySection = "meta" | "youtube" | "linkedin" | "x";

interface AccountPlatformInfo {
  label: string;
  /** CSS colour from globals.css. */
  color: string;
  /** What the platform calls the account Murmur works with. */
  accountKind: string;
  /** What the account has to be, if the platform asks for more than a login. */
  requirement?: string;
  /** What Murmur does with the account, as the connect dialog lists it. */
  uses: string[];
  section: PolicySection;
  /** Where on the platform people take Murmur's access away. */
  revoke?: { label: string; href: string };
}

const analytics = "Read the analytics of what you publish, to show what works";
const optimise =
  "Suggest when to post and how to change a post, for you to approve";

export const accountInfo: Record<AccountPlatform, AccountPlatformInfo> = {
  instagram: {
    label: "Instagram",
    color: "var(--instagram)",
    accountKind: "Instagram professional account",
    requirement: "Needs an Instagram professional account (Business or Creator).",
    uses: [
      "Publish posts, carousels and reels you schedule",
      analytics,
      optimise,
      "Edit captions of posts you published through Murmur, where Instagram allows it",
      "Read comments on your own posts, and reply to them by the rules you set",
    ],
    section: "meta",
  },
  facebook: {
    label: "Facebook",
    color: "var(--facebook)",
    accountKind: "Facebook Page",
    requirement: "Needs a Facebook Page that you manage.",
    uses: [
      "Publish posts you schedule to your Page",
      analytics,
      optimise,
      "Edit posts you published through Murmur, where Facebook allows it",
      "Read comments on your Page's posts, and reply to them by the rules you set",
    ],
    section: "meta",
  },
  threads: {
    label: "Threads",
    color: "var(--threads)",
    accountKind: "Threads profile",
    uses: [
      "Publish posts you schedule",
      analytics,
      optimise,
      "Read replies to your own posts, and answer them by the rules you set",
    ],
    section: "meta",
  },
  youtube: {
    label: "YouTube",
    color: "var(--youtube)",
    accountKind: "YouTube channel",
    uses: [
      "Upload videos you schedule to your channel",
      analytics,
      optimise,
      "Edit the title and description of videos you uploaded through Murmur",
      "Read comments on your own videos, and reply to them by the rules you set",
    ],
    section: "youtube",
    revoke: {
      label: "security.google.com/settings/security/permissions",
      href: "https://security.google.com/settings/security/permissions",
    },
  },
  linkedin: {
    label: "LinkedIn",
    color: "var(--linkedin)",
    accountKind: "LinkedIn Company Page or profile",
    requirement: "To post as a company, you need to be an admin of its LinkedIn Page.",
    uses: [
      "Publish posts you schedule to your profile or Company Page",
      analytics,
      optimise,
      "Edit posts you published through Murmur, where LinkedIn allows it",
      "Read comments on your own posts, and reply to them by the rules you set",
    ],
    section: "linkedin",
  },
  x: {
    label: "X",
    color: "var(--x)",
    accountKind: "X account",
    uses: [
      "Publish posts you schedule",
      analytics,
      optimise,
      "Reply once to people who replied to your post or mentioned you first, by the rules you set",
    ],
    section: "x",
  },
};

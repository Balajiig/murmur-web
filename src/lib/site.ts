export const site = {
  name: "Murmur",
  tagline: "Move your market as one.",
  description:
    "Plan one idea, publish it across LinkedIn, Instagram and YouTube, and let Murmur steer toward what works.",
  company: "YBOne Strategic Solutions Private Limited",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? null,
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;

/** Set to true once murmur-mark.png and murmur-logo.png are in public/brand/. */
export const BRAND_ASSETS_READY = false;

export const navLinks = [
  { label: "How it works", href: "/#how" },
  { label: "Features", href: "/#features" },
  { label: "Pricing", href: "/#pricing" },
  { label: "FAQ", href: "/#faq" },
] as const;

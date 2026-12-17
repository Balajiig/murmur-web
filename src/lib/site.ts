export const site = {
  name: "Murmur",
  tagline: "Move your market as one.",
  description:
    "Plan one idea, publish it across LinkedIn, Instagram and YouTube, and let Murmur steer toward what works.",
  company: "YBOne Strategic Solutions Private Limited",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@ybonesolutions.com",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
} as const;

/**
 * False until launch. Until then search engines are kept out, every page says
 * this is a preview, and signup is closed. Set NEXT_PUBLIC_SITE_LIVE=true to
 * launch.
 */
export const siteLive = process.env.NEXT_PUBLIC_SITE_LIVE === "true";

/** Where "Start free" goes: signup, or the demo login until launch. */
export const startHref = siteLive ? "/signup" : "/login?demo=1";

/** False falls back to a placeholder orb and text wordmark. */
export const BRAND_ASSETS_READY = true;

export const navLinks = [
  { label: "How it works", href: "/#how" },
  { label: "Features", href: "/#features" },
  { label: "Pricing", href: "/#pricing" },
  { label: "FAQ", href: "/#faq" },
] as const;

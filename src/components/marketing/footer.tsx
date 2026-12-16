import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/marketing/container";
import { site } from "@/lib/site";

// Changelog joins Product once it has a page.
const columns = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/#features" },
      { label: "Pricing", href: "/#pricing" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/#founders" },
      ...(site.supportEmail
        ? [{ label: "Contact", href: `mailto:${site.supportEmail}` }]
        : []),
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Refund Policy", href: "/refund" },
      { label: "Disclaimer", href: "/disclaimer" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t">
      <Container className="grid gap-10 py-16 sm:grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="sm:col-span-3 lg:col-span-1">
          <Link href="/" aria-label="Murmur home" className="inline-block">
            <Logo />
          </Link>
          <p className="mt-4 text-muted-foreground">{site.tagline}</p>
          <p className="mt-2 text-sm">
            {site.supportEmail ? (
              <a
                href={`mailto:${site.supportEmail}`}
                className="underline underline-offset-4"
              >
                {site.supportEmail}
              </a>
            ) : (
              "[SUPPORT EMAIL]"
            )}
          </p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-sm font-semibold">{column.title}</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>
      <Container>
        <p className="border-t py-6 text-sm text-muted-foreground">
          © 2026 {site.company}. All rights reserved.
        </p>
      </Container>
    </footer>
  );
}

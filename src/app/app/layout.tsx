import type { Metadata } from "next";
import Link from "next/link";

import { AppNav } from "@/components/app/app-nav";
import { PolicyGate } from "@/components/app/policy-gate";
import { Topbar } from "@/components/app/topbar";
import { VerifyEmailBanner } from "@/components/app/verify-email-banner";
import { Logo } from "@/components/brand/logo";
import { Providers } from "@/components/providers";
import { getPolicyVersion } from "@/lib/legal";

export const metadata: Metadata = {
  title: { default: "Overview", template: "%s | Murmur" },
  robots: { index: false },
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-foreground px-4 py-2 text-sm text-background focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <div className="flex flex-1">
        <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r bg-background lg:flex">
          <Link
            href="/app"
            aria-label="Murmur overview"
            className="flex h-16 items-center px-4"
          >
            <Logo />
          </Link>
          <div className="flex-1 overflow-y-auto px-3 py-2">
            <AppNav />
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />
          <VerifyEmailBanner />
          <main
            id="main"
            tabIndex={-1}
            className="w-full max-w-7xl flex-1 p-4 outline-none sm:p-6"
          >
            {children}
          </main>
        </div>
      </div>
      <PolicyGate version={getPolicyVersion()} />
    </Providers>
  );
}

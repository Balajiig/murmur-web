"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import { isActive, navItems } from "@/components/app/nav-items";
import { cn } from "@/lib/utils";

interface AppNavProps {
  onNavigate?: () => void;
}

function NavList({
  pathname,
  onNavigate,
}: AppNavProps & { pathname: string | null }) {
  return (
    <ul className="space-y-1">
      {navItems.map(({ label, href, icon: Icon }) => {
        const active = isActive(href, pathname);
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                active
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              <Icon aria-hidden className="size-4.5" />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function CurrentNavList(props: AppNavProps) {
  return <NavList pathname={usePathname()} {...props} />;
}

/** The path of a page like /app/flows/[id] is only known on request. */
export function AppNav(props: AppNavProps) {
  return (
    <nav aria-label="App">
      <Suspense fallback={<NavList pathname={null} {...props} />}>
        <CurrentNavList {...props} />
      </Suspense>
    </nav>
  );
}

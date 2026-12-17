import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { Orb } from "@/components/marketing/orb";
import { site } from "@/lib/site";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid flex-1 lg:grid-cols-2">
      <div className="flex flex-col px-4 py-4 sm:px-10">
        <Link href="/" aria-label="Murmur home" className="flex self-start">
          <Logo />
        </Link>
        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          {children}
        </main>
      </div>
      <div className="hidden flex-col items-center justify-center overflow-hidden border-l p-12 lg:flex">
        <Orb className="w-full max-w-md" />
        <p className="mt-6 text-center font-display text-3xl tracking-display">
          {site.tagline}
        </p>
      </div>
    </div>
  );
}

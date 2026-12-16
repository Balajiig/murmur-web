import type { Metadata } from "next";
import { Suspense } from "react";

import { BrokenLink } from "@/components/auth/broken-link";
import { VerifyEmail } from "@/components/auth/verify-email";

export const metadata: Metadata = {
  title: "Confirm your email",
  robots: { index: false },
  // The address holds a secret token, so never pass it on to another site.
  referrer: "no-referrer",
};

async function WithToken({
  searchParams,
}: Pick<PageProps<"/verify-email">, "searchParams">) {
  const { token } = await searchParams;
  return typeof token === "string" && token ? (
    <VerifyEmail token={token} />
  ) : (
    <BrokenLink href="/login" action="Go to log in" />
  );
}

export default function VerifyEmailPage({ searchParams }: PageProps<"/verify-email">) {
  return (
    <Suspense>
      <WithToken searchParams={searchParams} />
    </Suspense>
  );
}

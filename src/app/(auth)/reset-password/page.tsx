import type { Metadata } from "next";
import { Suspense } from "react";

import { BrokenLink } from "@/components/auth/broken-link";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = {
  title: "Set a new password",
  robots: { index: false },
  // The address holds a secret token, so never pass it on to another site.
  referrer: "no-referrer",
};

async function WithToken({
  searchParams,
}: Pick<PageProps<"/reset-password">, "searchParams">) {
  const { token } = await searchParams;
  return typeof token === "string" && token ? (
    <ResetPasswordForm token={token} />
  ) : (
    <BrokenLink href="/forgot-password" action="Get a new link" />
  );
}

export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <Suspense>
      <WithToken searchParams={searchParams} />
    </Suspense>
  );
}

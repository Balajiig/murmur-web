"use client";

import { MailIcon } from "lucide-react";

import { useMe } from "@/lib/api/hooks/account";
import { mockingEnabled } from "@/lib/env";

export function VerifyEmailBanner() {
  const { data: me } = useMe();
  if (!me || me.email_verified) return null;
  return (
    <p className="flex gap-2 border-b bg-accent px-4 py-2.5 text-sm sm:px-6">
      <MailIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span className="min-w-0 break-words">
        Please confirm your email. We sent a link to {me.email}.
        {mockingEnabled && " (Mock mode: it is in the terminal.)"}
      </span>
    </p>
  );
}

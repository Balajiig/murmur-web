"use client";

import { PlusIcon } from "lucide-react";

import { MobileNav } from "@/components/app/mobile-nav";
import { NotificationsMenu } from "@/components/app/notifications-menu";
import { UserMenu } from "@/components/app/user-menu";
import { ButtonLink } from "@/components/button-link";
import { Skeleton } from "@/components/ui/skeleton";
import { useMe } from "@/lib/api/hooks/account";

export function Topbar() {
  const { data: me, isPending } = useMe();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-background px-4 sm:px-6">
      <MobileNav />
      <div className="min-w-0 flex-1 truncate font-semibold">
        {isPending ? <Skeleton className="h-5 w-32" /> : me?.workspace.name}
      </div>
      <ButtonLink
        href="/app/compose"
        aria-label="New post"
        className="max-sm:size-10 max-sm:px-0"
      >
        <PlusIcon aria-hidden />
        <span className="max-sm:hidden">New post</span>
      </ButtonLink>
      <NotificationsMenu />
      <UserMenu />
    </header>
  );
}

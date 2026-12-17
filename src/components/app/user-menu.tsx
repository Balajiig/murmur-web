"use client";

import { LogOutIcon, SettingsIcon } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useMe } from "@/lib/api/hooks/account";
import { logOut } from "@/lib/auth/session";

function initials(name: string): string {
  const words = name.trim().split(/\s+/);
  return [words[0], words.length > 1 ? words[words.length - 1] : ""]
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

export function UserMenu() {
  const { data: me } = useMe();

  const leave = () => {
    logOut().catch(() =>
      toast.error("We could not log you out. Please try again."),
    );
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon" aria-label="Your account" />}
      >
        <Avatar aria-hidden>
          <AvatarFallback className="bg-accent font-medium text-accent-foreground">
            {me ? initials(me.name) : ""}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {me && (
          <>
            <div className="px-2 py-1.5 text-sm">
              <p className="truncate font-medium">{me.name}</p>
              <p className="truncate text-muted-foreground">{me.email}</p>
            </div>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem
          className="px-2 py-2"
          render={<Link href="/app/settings" />}
        >
          <SettingsIcon /> Settings
        </DropdownMenuItem>
        <DropdownMenuItem className="px-2 py-2" onClick={leave}>
          <LogOutIcon /> Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

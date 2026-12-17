"use client";

import { formatDistanceToNow } from "date-fns";
import { BellIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { ErrorState } from "@/components/app/states";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { useNotifications } from "@/lib/api/hooks/account";

export function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const { data, isPending, isError, refetch } = useNotifications();
  const unread = data?.filter((item) => !item.read).length ?? 0;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={
              unread > 0 ? `Notifications, ${unread} unread` : "Notifications"
            }
            className="relative"
          />
        }
      >
        <BellIcon className="size-5" />
        {unread > 0 && (
          <span className="absolute top-2 right-2 size-2.5 rounded-full border-2 border-background bg-primary" />
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 max-w-[calc(100vw-2rem)] p-2">
        <PopoverTitle className="px-2 pt-1 text-base font-semibold">
          Notifications
        </PopoverTitle>
        {isPending && (
          <div className="space-y-2 p-2">
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
        )}
        {isError && <ErrorState onRetry={() => void refetch()} />}
        {data?.length === 0 && (
          <p className="p-2 text-muted-foreground">You are all caught up.</p>
        )}
        {data && data.length > 0 && (
          <ul>
            {data.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href ?? "/app"}
                  onClick={() => setOpen(false)}
                  className="flex gap-3 rounded-md p-2 hover:bg-accent"
                >
                  <span
                    aria-hidden
                    className={
                      item.read
                        ? "mt-1.5 size-2 shrink-0"
                        : "mt-1.5 size-2 shrink-0 rounded-full bg-primary"
                    }
                  />
                  <span>
                    <span className="block font-medium">
                      {!item.read && <span className="sr-only">Unread: </span>}
                      {item.title}
                    </span>
                    <span className="text-muted-foreground">
                      {formatDistanceToNow(new Date(item.created_at), {
                        addSuffix: true,
                      })}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}

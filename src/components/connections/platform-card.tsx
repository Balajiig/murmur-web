"use client";

import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

import { YouTubeNotice } from "@/components/connections/youtube-notice";
import { PlatformIcon } from "@/components/platform-icon";
import { Button } from "@/components/ui/button";
import { accountInfo, type AccountPlatform } from "@/lib/accounts";
import type { Schema } from "@/lib/api/types";

type Connection = Schema<"Connection">;

interface PlatformCardProps {
  platform: AccountPlatform;
  connections: Connection[];
  onConnect: () => void;
  onDisconnect: (connection: Connection) => void;
}

export function PlatformCard({
  platform,
  connections,
  onConnect,
  onDisconnect,
}: PlatformCardProps) {
  const info = accountInfo[platform];
  const headingId = `connection-${platform}`;
  const expired = connections.some((item) => item.status === "expired");
  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col rounded-xl border bg-card p-5"
    >
      <div className="flex items-start gap-3">
        <span className="contents" style={{ color: info.color }}>
          <PlatformIcon platform={platform} className="mt-0.5 size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id={headingId} className="font-semibold">
            {info.label}
          </h2>
          <p className="text-sm text-muted-foreground">{info.accountKind}</p>
        </div>
        <StatusLabel count={connections.length} expired={expired} />
      </div>

      {connections.length > 0 && (
        <ul className="mt-4 divide-y rounded-lg border text-sm">
          {connections.map((connection) => (
            <li
              key={connection.id}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 p-3"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">
                  {connection.account_name}
                </p>
                <p
                  className={
                    connection.status === "expired"
                      ? "text-destructive"
                      : "text-muted-foreground"
                  }
                >
                  {connection.status === "expired"
                    ? "Murmur has lost access. Reconnect to keep posting."
                    : `Connected ${formatDistanceToNow(new Date(connection.connected_at), { addSuffix: true })}`}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Disconnect ${connection.account_name} from ${info.label}`}
                onClick={() => onDisconnect(connection)}
              >
                Disconnect
              </Button>
            </li>
          ))}
        </ul>
      )}

      {info.requirement && (
        <p className="mt-4 text-sm text-muted-foreground">{info.requirement}</p>
      )}
      {platform === "youtube" && (
        <YouTubeNotice className="mt-4 text-sm text-muted-foreground" />
      )}

      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-5">
        <Button
          variant={connections.length > 0 && !expired ? "outline" : "default"}
          onClick={onConnect}
        >
          {expired
            ? "Reconnect"
            : connections.length > 0
              ? "Connect another"
              : "Connect"}
        </Button>
        <Link
          href="/data-deletion"
          className="text-sm underline underline-offset-4"
          aria-label={`How to remove Murmur's access to ${info.label}`}
        >
          How to remove access
        </Link>
      </div>
    </section>
  );
}

function StatusLabel({ count, expired }: { count: number; expired: boolean }) {
  const [label, dot] = expired
    ? ["Needs reconnecting", "bg-destructive"]
    : count > 0
      ? ["Connected", "bg-[#2f8a4c]"]
      : ["Not connected", "bg-[#8a8a8a]"];
  return (
    <span className="flex shrink-0 items-center gap-1.5 text-sm">
      <span aria-hidden className={`size-2 rounded-full ${dot}`} />
      {label}
    </span>
  );
}

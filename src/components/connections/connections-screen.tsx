"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/app/page-header";
import { ErrorState } from "@/components/app/states";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { ConnectDialog } from "@/components/connections/connect-dialog";
import { PlatformCard } from "@/components/connections/platform-card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  accountInfo,
  accountPlatforms,
  type AccountPlatform,
  type PolicySection,
} from "@/lib/accounts";
import {
  useConnect,
  useConnections,
  useDisconnect,
} from "@/lib/api/hooks/connections";
import type { Schema } from "@/lib/api/types";

interface ConnectionsScreenProps {
  /** Links to the privacy policy section about each platform. */
  policyLinks: Record<PolicySection, string>;
}

const isAccountPlatform = (value: string | null): value is AccountPlatform =>
  accountPlatforms.some((platform) => platform === value);

export function ConnectionsScreen({ policyLinks }: ConnectionsScreenProps) {
  const connections = useConnections();
  const connect = useConnect();
  const disconnect = useDisconnect();
  const [connecting, setConnecting] = useState<AccountPlatform | null>(null);
  const [leaving, setLeaving] = useState<Schema<"Connection"> | null>(null);
  useReturnToasts();

  const byPlatform = (platform: AccountPlatform) =>
    (connections.data ?? []).filter((item) => item.platform === platform);

  const card = (platform: AccountPlatform) => (
    <PlatformCard
      key={platform}
      platform={platform}
      connections={byPlatform(platform)}
      onConnect={() => setConnecting(platform)}
      onDisconnect={setLeaving}
    />
  );

  return (
    <>
      <PageHeader
        title="Connections"
        description="Connect the accounts Murmur publishes to and replies from."
      />
      {connections.isError ? (
        <div className="rounded-xl border bg-card">
          <ErrorState
            message="We could not load your connections."
            onRetry={() => void connections.refetch()}
          />
        </div>
      ) : connections.isPending ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-busy>
          {accountPlatforms.map((platform) => (
            <Skeleton key={platform} className="h-56 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          <section aria-labelledby="meta-heading">
            <h2 id="meta-heading" className="font-semibold">
              Meta
            </h2>
            <p className="mb-3 text-sm text-muted-foreground">
              Instagram, Facebook Pages and Threads connect through Meta.
            </p>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {(["instagram", "facebook", "threads"] as const).map(card)}
            </div>
          </section>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {(["youtube", "linkedin", "x"] as const).map(card)}
          </div>
        </div>
      )}

      <ConnectDialog
        platform={connecting}
        policyHref={
          connecting ? policyLinks[accountInfo[connecting].section] : "/privacy"
        }
        pending={connect.isPending}
        onOpenChange={(open) => !open && setConnecting(null)}
        onContinue={(platform) => connect.mutate(platform)}
      />
      <ConfirmDialog
        open={leaving !== null}
        onOpenChange={(open) => !open && setLeaving(null)}
        title={leaving ? `Disconnect ${leaving.account_name}?` : "Disconnect?"}
        description="Disconnecting stops all scheduled variants, flows and rules for that account."
        confirmLabel="Disconnect"
        destructive
        onConfirm={() => {
          if (!leaving) return;
          const name = leaving.account_name;
          disconnect.mutate(leaving.id, {
            onSuccess: () => toast.success(`${name} is disconnected`),
          });
        }}
      />
    </>
  );
}

/** The platform's sign-in sends people back with ?connected= or ?error=. */
function useReturnToasts() {
  const params = useSearchParams();
  const router = useRouter();
  const connected = params.get("connected");
  const error = params.get("error");

  useEffect(() => {
    if (!connected && !error) return;
    if (isAccountPlatform(connected)) {
      toast.success(`${accountInfo[connected].label} is connected`);
    } else if (error) {
      toast.error(
        error === "access_denied"
          ? "The connection was cancelled. Nothing was changed."
          : "We could not connect that account. Please try again.",
      );
    }
    router.replace("/app/connections", { scroll: false });
  }, [connected, error, router]);
}

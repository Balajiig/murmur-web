"use client";

import { ErrorState } from "@/components/app/states";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardSummary } from "@/lib/api/hooks/dashboard";

const stats = [
  { key: "scheduled_this_week", label: "Scheduled this week" },
  { key: "published_this_week", label: "Published this week" },
  { key: "replies_sent_this_week", label: "Replies sent this week" },
  { key: "active_flows", label: "Active flows" },
] as const;

export function StatCards() {
  const { data, isError, refetch } = useDashboardSummary();

  if (isError) {
    return (
      <ErrorState
        onRetry={() => void refetch()}
        className="rounded-xl border bg-card"
      />
    );
  }
  return (
    <dl className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {stats.map(({ key, label }) => (
        <div
          key={key}
          className="flex flex-col justify-between gap-3 rounded-xl border bg-card p-4 sm:p-5"
        >
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="text-3xl font-semibold tracking-tight">
            {data ? data[key] : <Skeleton className="h-9 w-12" />}
          </dd>
        </div>
      ))}
    </dl>
  );
}

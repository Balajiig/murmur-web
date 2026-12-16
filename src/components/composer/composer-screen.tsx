"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { PageHeader } from "@/components/app/page-header";
import { EmptyState, ErrorState } from "@/components/app/states";
import { ButtonLink } from "@/components/button-link";
import { Composer } from "@/components/composer/composer";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/errors";
import { useMe } from "@/lib/api/hooks/account";
import { useConnections } from "@/lib/api/hooks/connections";
import { usePost } from "@/lib/api/hooks/posts";
import { newValues, valuesFromPost } from "@/lib/composer/values";
import { canEditPosts } from "@/lib/permissions";
import { suggestInstant, toSlot } from "@/lib/zoned-time";
import { LockIcon } from "lucide-react";

const DAY = 24 * 60 * 60 * 1000;

/** The time from the calendar, if it is valid. Otherwise tomorrow morning. */
function startInstant(at: string | null, timeZone: string): string {
  const time = at ? Date.parse(at) : NaN;
  if (!Number.isNaN(time)) return new Date(time).toISOString();
  const tomorrow = new Date(Date.now() + DAY);
  return (
    suggestInstant(toSlot(tomorrow, timeZone).date, timeZone) ??
    tomorrow.toISOString()
  );
}

export function ComposerScreen() {
  const params = useSearchParams();
  const postId = params.get("post");
  const at = params.get("at");
  const me = useMe();
  const accounts = useConnections();
  const post = usePost(postId);
  // Next keeps this page alive, so unfinished work is still here after a look
  // at the calendar. A new round starts an empty form once a post is done.
  const [round, setRound] = useState(0);

  const title = postId ? "Edit post" : "New post";
  const failed = [me, accounts, post].find((query) => query.isError);
  if (failed) {
    const missing =
      failed.error instanceof ApiError && failed.error.status === 404;
    return (
      <>
        <PageHeader title={title} />
        <ErrorState
          className="rounded-xl border bg-card"
          message={missing ? "This post no longer exists." : undefined}
          onRetry={() => void failed.refetch()}
        />
      </>
    );
  }
  if (!me.data || !accounts.data || (postId && !post.data)) {
    return (
      <>
        <PageHeader title={title} />
        <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
          <Skeleton className="h-[40rem] bg-card" />
          <Skeleton className="h-96 bg-card" />
        </div>
      </>
    );
  }
  if (!canEditPosts(me.data)) {
    return (
      <>
        <PageHeader title={title} />
        <div className="rounded-xl border bg-card">
          <EmptyState
            icon={LockIcon}
            title="You can view posts, not write them"
            text="Ask an owner or admin of this workspace for the editor role."
            action={<ButtonLink href="/app/calendar">Open calendar</ButtonLink>}
          />
        </div>
      </>
    );
  }

  const { timezone } = me.data.workspace;
  return (
    <Composer
      key={`${postId ?? at ?? "new"}-${round}`}
      me={me.data}
      accounts={accounts.data}
      post={postId ? post.data : undefined}
      start={() =>
        postId && post.data
          ? valuesFromPost(post.data, timezone, accounts.data)
          : newValues(toSlot(startInstant(at, timezone), timezone), accounts.data)
      }
      onDone={() => setRound((value) => value + 1)}
    />
  );
}

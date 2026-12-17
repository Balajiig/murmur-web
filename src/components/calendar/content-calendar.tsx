"use client";

import { useCalendarController } from "@fullcalendar/react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/app/page-header";
import { ErrorState } from "@/components/app/states";
import CalendarBoard, {
  boardViews,
  type BoardView,
} from "@/components/calendar/calendar-board";
import { CalendarFilters } from "@/components/calendar/calendar-filters";
import {
  isFiltered,
  noFilter,
  toItems,
  type CalendarItem,
} from "@/components/calendar/filter";
import { PostSheet } from "@/components/calendar/post-sheet";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMe } from "@/lib/api/hooks/account";
import { usePosts } from "@/lib/api/hooks/posts";
import { useUpdateVariant } from "@/lib/api/hooks/variants";
import type { Schema } from "@/lib/api/types";
import { canEditPosts, scheduledStatus } from "@/lib/permissions";
import { formatInstant, suggestInstant, toSlot } from "@/lib/zoned-time";

const phone = "(max-width: 639px)";

/** Null until the browser has answered, so the first view is the right one. */
function useIsPhone(): boolean | null {
  return useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia(phone);
      query.addEventListener("change", notify);
      return () => query.removeEventListener("change", notify);
    },
    () => window.matchMedia(phone).matches,
    () => null,
  );
}

export function CalendarSkeleton() {
  return (
    <div aria-hidden className="grid grid-cols-7 gap-2 p-4">
      {Array.from({ length: 28 }, (_, index) => (
        <Skeleton key={index} className="h-20" />
      ))}
    </div>
  );
}

export function ContentCalendar() {
  const me = useMe();
  const isPhone = useIsPhone();

  if (me.isError) {
    return (
      <>
        <PageHeader title="Calendar" />
        <ErrorState
          onRetry={() => void me.refetch()}
          className="rounded-xl border bg-card"
        />
      </>
    );
  }
  if (!me.data || isPhone === null) {
    return (
      <>
        <PageHeader title="Calendar" />
        <div className="rounded-xl border bg-card">
          <CalendarSkeleton />
        </div>
      </>
    );
  }
  return (
    <LoadedCalendar
      me={me.data}
      initialView={isPhone ? "listMonth" : "dayGridMonth"}
    />
  );
}

interface LoadedCalendarProps {
  me: Schema<"Me">;
  initialView: BoardView;
}

function LoadedCalendar({ me, initialView }: LoadedCalendarProps) {
  const { timezone } = me.workspace;
  const router = useRouter();
  const controller = useCalendarController();
  const [filter, setFilter] = useState(noFilter);
  const [range, setRange] = useState<{ from: string; to: string } | null>(null);
  const updateVariant = useUpdateVariant();

  // A link can open a post: /app/calendar?post=...
  const linkedPost = useSearchParams().get("post");
  const [pickedPost, setPickedPost] = useState<string | null>(null);
  const openPost = pickedPost ?? linkedPost;
  const closePost = () => {
    setPickedPost(null);
    if (linkedPost) window.history.replaceState(null, "", "/app/calendar");
  };
  // Next keeps this page alive in the background, so close the panel on leaving.
  useLayoutEffect(() => () => setPickedPost(null), []);

  const posts = usePosts(
    range && {
      ...range,
      platforms: filter.platforms,
      campaign: filter.campaign || undefined,
      status: filter.status || undefined,
    },
  );
  const items = toItems(posts.data ?? [], filter);

  const move = (item: CalendarItem, to: Date, revert: () => void) => {
    if (to.getTime() <= Date.now()) {
      revert();
      toast.error("That time has passed. Choose a later one.");
      return;
    }
    const { id, status } = item.variant;
    const scheduled_at = to.toISOString();
    updateVariant.mutate(
      {
        id,
        scheduled_at,
        // Moving a failed post gives it a new attempt.
        ...(status === "failed" && { status: scheduledStatus(me) }),
      },
      {
        onSuccess: () =>
          toast.success(`Moved to ${formatInstant(scheduled_at, timezone)}`),
        onError: revert,
      },
    );
  };

  const pickDate = (date: Date, wholeDay: boolean) => {
    const at = wholeDay
      ? suggestInstant(toSlot(date, timezone).date, timezone)
      : date.getTime() > Date.now()
        ? date.toISOString()
        : null;
    if (at) router.push(`/app/compose?at=${encodeURIComponent(at)}`);
    else toast.info("That time has passed. Choose a later one.");
  };

  const view = controller.view;
  const buttons = controller.getButtonState();

  return (
    <>
      <PageHeader
        title="Calendar"
        description={`Times are in ${timezone.replaceAll("_", " ")}.`}
      />
      <CalendarFilters value={filter} onChange={setFilter} />

      <section
        aria-label="Posts"
        className="mt-4 overflow-hidden rounded-xl border bg-card"
      >
        <div className="flex flex-wrap items-center gap-x-2 gap-y-3 border-b p-3 sm:px-4">
          <Button
            variant="outline"
            size="icon"
            aria-label="Previous"
            onClick={() => controller.prev()}
          >
            <ChevronLeftIcon />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Next"
            onClick={() => controller.next()}
          >
            <ChevronRightIcon />
          </Button>
          <Button
            variant="outline"
            disabled={buttons.today?.isDisabled}
            onClick={() => controller.today()}
          >
            Today
          </Button>
          <h2 aria-live="polite" className="ml-1 text-lg font-semibold">
            {view?.title}
          </h2>
          <div
            role="group"
            aria-label="View"
            className="ml-auto flex gap-1 rounded-full border p-1 max-sm:w-full"
          >
            {boardViews.map(({ id, label }) => {
              const active = (view?.type ?? initialView) === id;
              return (
                <Button
                  key={id}
                  size="sm"
                  variant="ghost"
                  aria-pressed={active}
                  onClick={() => controller.changeView(id)}
                  className={
                    active
                      ? "flex-1 bg-accent"
                      : "flex-1 text-muted-foreground"
                  }
                >
                  {label}
                </Button>
              );
            })}
          </div>
        </div>

        {posts.isError ? (
          <ErrorState
            message="We could not load your posts."
            onRetry={() => void posts.refetch()}
          />
        ) : (
          isFiltered(filter) &&
          posts.isSuccess &&
          items.length === 0 && (
            <p role="status" className="border-b px-4 py-3 text-sm">
              No posts match these filters.
            </p>
          )
        )}

        <div aria-busy={posts.isPending}>
          <CalendarBoard
            controller={controller}
            initialView={initialView}
            timeZone={timezone}
            items={items}
            editable={canEditPosts(me)}
            onRangeChange={(from, to) =>
              setRange({ from: from.toISOString(), to: to.toISOString() })
            }
            onOpen={setPickedPost}
            onMove={move}
            onPickDate={pickDate}
          />
        </div>
      </section>

      <PostSheet me={me} postId={openPost} onClose={closePost} />
    </>
  );
}

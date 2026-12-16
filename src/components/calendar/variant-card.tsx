"use client";

import {
  CheckIcon,
  CircleAlertIcon,
  ExternalLinkIcon,
  RotateCwIcon,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { MediaThumb } from "@/components/media-thumb";
import { PlatformIcon } from "@/components/platform-icon";
import { PostStatusBadge } from "@/components/post-status-badge";
import { SlotField } from "@/components/slot-field";
import { Button } from "@/components/ui/button";
import { useRetryVariant, useUpdateVariant } from "@/lib/api/hooks/variants";
import type { Schema } from "@/lib/api/types";
import { canApprove, canEditPosts, scheduledStatus } from "@/lib/permissions";
import { platformInfo } from "@/lib/platforms";
import { isLocked } from "@/lib/post-status";
import { formatInstant, fromSlot, toSlot } from "@/lib/zoned-time";

interface VariantCardProps {
  me: Schema<"Me">;
  variant: Schema<"PostVariant">;
  accountName: string;
}

export function VariantCard({ me, variant, accountName }: VariantCardProps) {
  const { platform, status, scheduled_at } = variant;
  const { label, color } = platformInfo[platform];
  const { timezone } = me.workspace;
  const update = useUpdateVariant();
  const retry = useRetryVariant();
  const [moving, setMoving] = useState(false);
  const editable = canEditPosts(me);

  const decide = (next: "scheduled" | "draft", message: string) =>
    update.mutate(
      { id: variant.id, status: next },
      { onSuccess: () => toast.success(message) },
    );

  return (
    <article
      aria-label={label}
      className="rounded-xl border bg-card p-4 text-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 font-semibold">
            <span className="contents" style={{ color }}>
              <PlatformIcon platform={platform} />
            </span>
            {label}
          </h3>
          <p className="mt-0.5 truncate text-muted-foreground">{accountName}</p>
        </div>
        <PostStatusBadge status={status} />
      </div>

      <p className="mt-3 text-muted-foreground">
        {status === "published" ? "Published" : "Planned for"}{" "}
        <span className="text-foreground">
          {formatInstant(scheduled_at, timezone)}
        </span>
      </p>

      {variant.title && <p className="mt-3 font-semibold">{variant.title}</p>}
      <p className="mt-2 break-words whitespace-pre-line">
        {variant.caption || (
          <span className="text-muted-foreground">No caption yet</span>
        )}
      </p>
      {variant.media.length > 0 && (
        <ul
          aria-label={`${variant.media.length} media`}
          className="mt-3 flex flex-wrap gap-2"
        >
          {variant.media.map((media) => (
            <li key={media.url}>
              <MediaThumb media={media} className="size-16 rounded-md" />
            </li>
          ))}
        </ul>
      )}

      {status === "failed" && (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg bg-destructive/8 p-3">
          <CircleAlertIcon
            aria-hidden
            className="size-4 shrink-0 text-destructive"
          />
          <p className="min-w-40 flex-1">
            {variant.error ?? "The platform refused this post."}
          </p>
          {editable && (
            <Button
              size="sm"
              disabled={retry.isPending}
              onClick={() => retry.mutate(variant.id)}
            >
              <RotateCwIcon aria-hidden /> Retry
            </Button>
          )}
        </div>
      )}

      {moving && (
        <MoveForm
          variant={variant}
          timeZone={timezone}
          pending={update.isPending}
          onCancel={() => setMoving(false)}
          onSave={(instant) =>
            update.mutate(
              {
                id: variant.id,
                scheduled_at: instant,
                ...(status === "failed" && { status: scheduledStatus(me) }),
              },
              {
                onSuccess: () => {
                  setMoving(false);
                  toast.success(`Moved to ${formatInstant(instant, timezone)}`);
                },
              },
            )
          }
        />
      )}

      <div className="mt-4 flex flex-wrap gap-2 empty:hidden">
        {status === "pending_approval" && canApprove(me) && (
          <>
            <Button
              size="sm"
              disabled={update.isPending}
              onClick={() => {
                // Approving a post whose time has passed would publish it now.
                if (Date.parse(scheduled_at) > Date.now()) {
                  decide("scheduled", "Approved and scheduled");
                } else {
                  toast.error("Its time has passed. Change the time first.");
                }
              }}
            >
              <CheckIcon aria-hidden /> Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={update.isPending}
              onClick={() => decide("draft", "Sent back as a draft")}
            >
              Send back
            </Button>
          </>
        )}
        {editable && !isLocked(status) && !moving && (
          <Button size="sm" variant="outline" onClick={() => setMoving(true)}>
            Change time
          </Button>
        )}
        {status === "published" && variant.permalink && (
          <a
            href={variant.permalink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-primary-strong underline underline-offset-4"
          >
            View on {label}
            <ExternalLinkIcon aria-hidden className="size-3.5" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        )}
      </div>
    </article>
  );
}

interface MoveFormProps {
  variant: Schema<"PostVariant">;
  timeZone: string;
  pending: boolean;
  onSave: (instant: string) => void;
  onCancel: () => void;
}

/** The way to reschedule without dragging. */
function MoveForm({
  variant,
  timeZone,
  pending,
  onSave,
  onCancel,
}: MoveFormProps) {
  const [slot, setSlot] = useState(() =>
    toSlot(variant.scheduled_at, timeZone),
  );
  const [error, setError] = useState<string>();

  return (
    <form
      className="mt-4 space-y-3 rounded-lg border p-3"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const instant = fromSlot(slot, timeZone);
        if (!instant) setError("Choose a date and time");
        else if (Date.parse(instant) <= Date.now()) {
          setError("Choose a time in the future");
        } else onSave(instant);
      }}
    >
      <SlotField
        legend="New time"
        value={slot}
        onChange={(value) => {
          setSlot(value);
          setError(undefined);
        }}
        timeZone={timeZone}
        error={error}
      />
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={pending}>
          Save
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

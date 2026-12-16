"use client";

import { SparklesIcon } from "lucide-react";
import Link from "next/link";
import { useId } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import { CaptionField } from "@/components/composer/caption-field";
import { MediaField } from "@/components/composer/media-field";
import { FilterSelect } from "@/components/filter-select";
import { SlotField } from "@/components/slot-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Schema } from "@/lib/api/types";
import {
  resolveVariant,
  type ComposerValues,
  type VariantValues,
} from "@/lib/composer/values";
import {
  platformInfo,
  type Platform,
  type PlatformLimits,
} from "@/lib/platforms";

interface VariantPanelProps {
  platform: Platform;
  limits: PlatformLimits;
  accounts: Schema<"Connection">[];
  timeZone: string;
  minDate: string;
  adapting: boolean;
  onAdapt: () => void;
  onUploading: (uploading: boolean) => void;
}

/** Says whether a field follows the main post, and lets it follow again. */
function FollowNote({
  own,
  onFollow,
}: {
  own: boolean;
  onFollow: () => void;
}) {
  if (!own) {
    return (
      <span className="text-sm text-muted-foreground">Same as main post</span>
    );
  }
  return (
    <Button type="button" variant="link" size="sm" onClick={onFollow} className="h-5 px-0 text-sm">
      Use main post
    </Button>
  );
}

export function VariantPanel({
  platform,
  limits,
  accounts,
  timeZone,
  minDate,
  adapting,
  onAdapt,
  onUploading,
}: VariantPanelProps) {
  const id = useId();
  const { label } = platformInfo[platform];
  const { control, setValue, getValues, formState } =
    useFormContext<ComposerValues>();
  const values = useWatch({ control }) as ComposerValues;
  const own = values.variants[platform];
  const current = resolveVariant(values, platform);
  const errors = formState.errors.variants?.[platform];
  const choices = accounts.filter((item) => item.platform === platform);
  const account = choices.find((item) => item.id === own.account_id);

  const set = <Key extends keyof VariantValues>(
    key: Key,
    value: VariantValues[Key],
  ) => {
    const variant = getValues(`variants.${platform}`);
    setValue(
      `variants.${platform}`,
      { ...variant, [key]: value },
      { shouldDirty: true },
    );
  };
  const currentMedia = () => resolveVariant(getValues(), platform).media;

  return (
    <div className="space-y-6">
      <div>
        <p id={`${id}-account`} className="mb-2 text-sm font-medium">
          Account
        </p>
        {choices.length > 1 ? (
          <FilterSelect
            label={`${label} account`}
            anyLabel="Choose an account"
            value={own.account_id}
            onChange={(value) => set("account_id", value)}
            options={choices.map((item) => ({
              value: item.id,
              label: item.account_name,
            }))}
            className="w-full"
          />
        ) : (
          <p className="text-sm">
            {account?.account_name ?? `No ${label} account connected`}
          </p>
        )}
        {account?.status === "expired" && !errors?.account_id && (
          <p className="mt-2 text-sm text-primary-hover">
            Murmur has lost access to this account. You can plan the post, but{" "}
            <Link
              href="/app/connections"
              className="underline underline-offset-4"
            >
              reconnect it
            </Link>{" "}
            before it goes out.
          </p>
        )}
        {errors?.account_id && (
          <p role="alert" className="mt-2 text-sm text-destructive">
            {errors.account_id.message}.{" "}
            <Link
              href="/app/connections"
              className="underline underline-offset-4"
            >
              Open Connections
            </Link>
          </p>
        )}
      </div>

      {limits.max_title !== null && (
        <div>
          <div className="mb-2 flex justify-between gap-2 text-sm">
            <label htmlFor={`${id}-title`} className="font-medium">
              Video title
            </label>
            <span
              className={
                own.title.length > limits.max_title
                  ? "font-medium text-destructive tabular-nums"
                  : "text-muted-foreground tabular-nums"
              }
            >
              {own.title.length} / {limits.max_title}
            </span>
          </div>
          <Input
            id={`${id}-title`}
            value={own.title}
            onChange={(event) => set("title", event.target.value)}
            aria-invalid={
              Boolean(errors?.title) || own.title.length > limits.max_title
            }
            aria-describedby={`${id}-title-note`}
            className="bg-background"
          />
          <p
            id={`${id}-title-note`}
            role={errors?.title ? "alert" : undefined}
            className="mt-2 text-sm text-destructive empty:hidden"
          >
            {errors?.title?.message}
          </p>
        </div>
      )}

      <CaptionField
        label={platform === "youtube" ? "Description" : "Caption"}
        value={current.caption}
        onChange={(value) => set("caption", value)}
        max={limits.max_caption}
        error={errors?.caption?.message}
        action={
          <div className="flex items-center gap-3">
            <FollowNote
              own={own.caption !== null}
              onFollow={() => set("caption", null)}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={adapting || !values.caption.trim()}
              title={
                values.caption.trim() ? undefined : "Write the main caption first"
              }
              onClick={onAdapt}
            >
              <SparklesIcon aria-hidden />
              {adapting ? "Adapting…" : "Adapt with AI"}
            </Button>
          </div>
        }
      />

      <MediaField
        label={`${label} media`}
        value={current.media}
        types={limits.media.types}
        onAdd={(added) => set("media", [...currentMedia(), ...added])}
        onRemove={(url) =>
          set(
            "media",
            currentMedia().filter((item) => item.url !== url),
          )
        }
        onUploading={onUploading}
        error={errors?.media?.message}
        action={
          <FollowNote
            own={own.media !== null}
            onFollow={() => set("media", null)}
          />
        }
      />

      <SlotField
        legend={`${label} time`}
        value={current.slot}
        min={minDate}
        timeZone={timeZone}
        onChange={(value) => set("slot", value)}
        error={errors?.slot?.message}
        action={
          <FollowNote
            own={own.slot !== null}
            onFollow={() => set("slot", null)}
          />
        }
      />
    </div>
  );
}

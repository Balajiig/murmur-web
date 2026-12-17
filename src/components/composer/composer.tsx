"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { PageHeader } from "@/components/app/page-header";
import { CaptionField } from "@/components/composer/caption-field";
import { MediaField } from "@/components/composer/media-field";
import { PreviewCard } from "@/components/composer/preview-card";
import { VariantPanel } from "@/components/composer/variant-panel";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { FilterSelect } from "@/components/filter-select";
import { PlatformIcon } from "@/components/platform-icon";
import { PlatformToggle } from "@/components/platform-toggle";
import { PostStatusBadge } from "@/components/post-status-badge";
import { SlotField } from "@/components/slot-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePlatformLimits } from "@/lib/api/hooks/platform-limits";
import { useCampaigns, useSavePost } from "@/lib/api/hooks/posts";
import { useAdaptVariant } from "@/lib/api/hooks/variants";
import type { Schema } from "@/lib/api/types";
import { composerSchema } from "@/lib/composer/schema";
import {
  editablePlatforms,
  resolveVariant,
  toRequest,
  type ComposerValues,
  type Intent,
  type VariantValues,
} from "@/lib/composer/values";
import { needsApproval, scheduledStatus } from "@/lib/permissions";
import { platformInfo, platforms, type Platform } from "@/lib/platforms";
import { isLocked } from "@/lib/post-status";
import { toSlot } from "@/lib/zoned-time";

interface ComposerProps {
  me: Schema<"Me">;
  accounts: Schema<"Connection">[];
  /** The saved post being edited, if any. */
  post?: Schema<"Post">;
  start: () => ComposerValues;
  onDone: () => void;
}

const names = new Intl.ListFormat("en", { type: "conjunction" });

export function Composer({ me, accounts, post, start, onDone }: ComposerProps) {
  const id = useId();
  const router = useRouter();
  const { timezone } = me.workspace;
  const limits = usePlatformLimits();
  const { data: campaigns = [] } = useCampaigns();
  const savePost = useSavePost();
  const adapt = useAdaptVariant();

  const schema = useMemo(
    () => composerSchema({ limits, accounts, timeZone: timezone }),
    [limits, accounts, timezone],
  );
  const [initial] = useState(start);
  const form = useForm<ComposerValues>({
    resolver: zodResolver(schema),
    defaultValues: initial,
  });
  const {
    control,
    register,
    setValue,
    getValues,
    handleSubmit,
    trigger,
    formState,
  } = form;
  const values = useWatch({ control }) as ComposerValues;
  const { errors, isDirty, isSubmitted } = formState;

  const [postId, setPostId] = useState(post?.id);
  const enabled = platforms.filter((item) => values.variants[item].enabled);
  const [picked, setPicked] = useState<Platform>("instagram");
  const tab = enabled.includes(picked) ? picked : enabled[0];
  const [uploads, setUploads] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [today] = useState(() => toSlot(new Date(), timezone).date);
  const busy = savePost.isPending || uploads > 0;

  // The main post feeds every platform, so one edit can settle errors anywhere.
  useEffect(() => {
    if (isSubmitted) void trigger();
  }, [values, isSubmitted, trigger]);

  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  const countUploads = (uploading: boolean) =>
    setUploads((count) => count + (uploading ? 1 : -1));
  const change = { shouldDirty: true } as const;

  /** Saves, and notes the ids that the new post and its versions received. */
  const save = async (
    statusOf: (variant: VariantValues) => Schema<"VariantInput">["status"],
    at?: string,
  ) => {
    const saved = await savePost.mutateAsync({
      id: postId,
      ...toRequest(getValues(), timezone, statusOf, at),
    });
    setPostId(saved.id);
    for (const { id: variantId, platform, status } of saved.variants) {
      setValue(`variants.${platform}.id`, variantId);
      setValue(`variants.${platform}.status`, status);
    }
    return saved;
  };

  /** Keeps each version where it is, for saves the user did not ask for. */
  const keepStatus = ({ status }: VariantValues) =>
    status === "scheduled" || status === "pending_approval"
      ? scheduledStatus(me)
      : "draft";

  const finish = (message: string) => {
    toast.success(message);
    form.reset(getValues());
    onDone();
    router.push("/app/calendar");
  };

  const run = (intent: Intent) => {
    setValue("intent", intent);
    return handleSubmit(
      async (checked) => {
        if (intent === "publish") {
          setConfirming(true);
          return;
        }
        const review = intent === "schedule" && needsApproval(me);
        try {
          await save(() =>
            intent === "draft" ? "draft" : scheduledStatus(me),
          );
          finish(
            intent === "draft"
              ? "Draft saved"
              : review
                ? "Sent for approval"
                : `Scheduled for ${names.format(
                    editablePlatforms(checked).map(
                      (item) => platformInfo[item].label,
                    ),
                  )}`,
          );
        } catch {
          // The shared error toast has already said so.
        }
      },
      (problems) => {
        const broken = platforms.find((item) => problems.variants?.[item]);
        if (broken) setPicked(broken);
        toast.error("Some details need a look before this can go out.");
      },
    )();
  };

  const publishNow = async () => {
    try {
      await save(() => "scheduled", new Date().toISOString());
      finish("Publishing now");
    } catch {
      // The shared error toast has already said so.
    }
  };

  /** The adapt endpoint works on a saved version, so save a draft first. */
  const adaptFor = async (platform: Platform) => {
    const { title, caption } = getValues();
    if (!title.trim()) {
      const [line] = caption.trim().split("\n");
      setValue("title", line.slice(0, 60), change);
    }
    try {
      let variantId = getValues(`variants.${platform}.id`);
      if (!variantId) {
        const saved = await save(keepStatus);
        variantId = saved.variants.find(
          (variant) => variant.platform === platform,
        )?.id;
      }
      if (!variantId) return;
      const before = getValues(`variants.${platform}`);
      const suggestion = await adapt.mutateAsync({ id: variantId, caption });
      setValue(
        `variants.${platform}`,
        {
          ...getValues(`variants.${platform}`),
          caption: suggestion.caption,
          ...(suggestion.title && { title: suggestion.title }),
        },
        change,
      );
      toast.success(`${platformInfo[platform].label} version adapted`, {
        description: "Read it before you schedule.",
        action: {
          label: "Undo",
          onClick: () =>
            setValue(
              `variants.${platform}`,
              {
                ...getValues(`variants.${platform}`),
                caption: before.caption,
                title: before.title,
              },
              change,
            ),
        },
      });
    } catch {
      // The shared error toast has already said so.
    }
  };

  const toggle = (platform: Platform) => {
    const next = !values.variants[platform].enabled;
    setValue(`variants.${platform}.enabled`, next, change);
    if (next) setPicked(platform);
  };

  const editable = editablePlatforms(values);
  const shown = tab && resolveVariant(values, tab);
  const wasScheduled = platforms.some((item) => {
    const { status } = values.variants[item];
    return status === "scheduled" || status === "pending_approval";
  });
  const mediaTypes = [
    ...new Set(platforms.flatMap((item) => limits[item].media.types)),
  ];

  return (
    <FormProvider {...form}>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void run("schedule");
        }}
      >
        <PageHeader title={post ? "Edit post" : "New post"} />
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="min-w-0 space-y-6">
            <section
              aria-label="Main post"
              className="space-y-6 rounded-xl border bg-card p-4 sm:p-6"
            >
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`${id}-title`}
                    className="mb-2 block text-sm font-medium"
                  >
                    Post title
                  </label>
                  <Input
                    id={`${id}-title`}
                    aria-invalid={Boolean(errors.title)}
                    aria-describedby={`${id}-title-note`}
                    {...register("title")}
                  />
                  <p
                    id={`${id}-title-note`}
                    role={errors.title ? "alert" : undefined}
                    className={
                      errors.title
                        ? "mt-2 text-sm text-destructive"
                        : "mt-2 text-sm text-muted-foreground"
                    }
                  >
                    {errors.title?.message ?? "Only your team sees this"}
                  </p>
                </div>
                <div>
                  <label
                    htmlFor={`${id}-campaign`}
                    className="mb-2 block text-sm font-medium"
                  >
                    Campaign
                  </label>
                  <FilterSelect
                    id={`${id}-campaign`}
                    label="Campaign"
                    anyLabel="No campaign"
                    value={values.campaign_id}
                    onChange={(value) => setValue("campaign_id", value, change)}
                    options={campaigns.map(({ id: value, name }) => ({
                      value,
                      label: name,
                    }))}
                    className="w-full"
                  />
                </div>
              </div>

              <CaptionField
                label="Main caption"
                value={values.caption}
                onChange={(value) => setValue("caption", value, change)}
                hint="Every platform starts from this. Change any of them below."
              />

              <MediaField
                label="Media"
                value={values.media}
                types={mediaTypes}
                onAdd={(added) =>
                  setValue("media", [...getValues("media"), ...added], change)
                }
                onRemove={(url) =>
                  setValue(
                    "media",
                    getValues("media").filter((item) => item.url !== url),
                    change,
                  )
                }
                onUploading={countUploads}
              />

              <SlotField
                legend="Date and time"
                value={values.slot}
                min={today}
                timeZone={timezone}
                onChange={(value) => setValue("slot", value, change)}
              />
            </section>

            <section
              aria-label="Platforms"
              className="rounded-xl border bg-card p-4 sm:p-6"
            >
              <h2 className="text-sm font-medium">Publish to</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {platforms.map((platform) => {
                  const { enabled: on, status } = values.variants[platform];
                  return (
                    <PlatformToggle
                      key={platform}
                      platform={platform}
                      pressed={on}
                      // What is already out cannot be taken back here.
                      disabled={Boolean(status && isLocked(status))}
                      onClick={() => toggle(platform)}
                    />
                  );
                })}
              </div>
              {errors.variants?.message && (
                <p role="alert" className="mt-3 text-sm text-destructive">
                  {errors.variants.message}
                </p>
              )}

              {tab && (
                <Tabs
                  value={tab}
                  onValueChange={(value) => setPicked(value as Platform)}
                  className="mt-6 gap-6"
                >
                  <TabsList
                    aria-label="Versions"
                    className="w-full group-data-horizontal/tabs:h-11"
                  >
                    {enabled.map((platform) => (
                      <TabsTrigger key={platform} value={platform}>
                        <span
                          className="contents"
                          style={{ color: platformInfo[platform].color }}
                        >
                          <PlatformIcon platform={platform} />
                        </span>
                        <span className="max-[400px]:sr-only">
                          {platformInfo[platform].label}
                        </span>
                        {errors.variants?.[platform] && (
                          <>
                            <span
                              aria-hidden
                              className="size-2 rounded-full bg-destructive"
                            />
                            <span className="sr-only">needs attention</span>
                          </>
                        )}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  {enabled.map((platform) => {
                    const { status } = values.variants[platform];
                    return (
                      <TabsContent key={platform} value={platform}>
                        {status && isLocked(status) ? (
                          <div className="space-y-3">
                            <PostStatusBadge status={status} />
                            <p className="text-muted-foreground">
                              This version is already out, so it can no longer
                              be changed here.
                            </p>
                          </div>
                        ) : (
                          <VariantPanel
                            platform={platform}
                            limits={limits[platform]}
                            accounts={accounts}
                            timeZone={timezone}
                            minDate={today}
                            adapting={
                              adapt.isPending || savePost.isPending
                            }
                            onAdapt={() => void adaptFor(platform)}
                            onUploading={countUploads}
                          />
                        )}
                      </TabsContent>
                    );
                  })}
                </Tabs>
              )}
            </section>
          </div>

          {tab && shown && (
            <aside aria-label="Preview" className="xl:sticky xl:top-22">
              <div className="mx-auto max-w-sm">
                <PreviewCard
                  platform={tab}
                  accountName={
                    accounts.find((item) => item.id === shown.account_id)
                      ?.account_name ?? "No account"
                  }
                  title={shown.title}
                  caption={shown.caption}
                  media={shown.media}
                />
              </div>
            </aside>
          )}
        </div>

        <div className="sticky bottom-0 z-20 -mx-4 mt-6 -mb-4 flex flex-wrap items-center justify-end gap-2 border-t bg-background p-3 sm:-mx-6 sm:-mb-6 sm:px-6">
          <Button
            type="button"
            variant="ghost"
            disabled={busy}
            onClick={() => void run("draft")}
            className="max-sm:px-3"
          >
            {wasScheduled ? "Back to draft" : "Save draft"}
          </Button>
          {!needsApproval(me) && (
            <Button
              type="button"
              variant="outline"
              disabled={busy || editable.length === 0}
              onClick={() => void run("publish")}
              className="max-sm:px-3"
            >
              Publish now
            </Button>
          )}
          <Button
            type="submit"
            disabled={busy || editable.length === 0}
            className="max-sm:px-4"
          >
            {needsApproval(me) ? "Send for approval" : "Schedule"}
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Publish now?"
        description={`This goes out right away on ${names.format(
          editable.map((item) => platformInfo[item].label),
        )}.`}
        confirmLabel="Publish now"
        onConfirm={() => void publishNow()}
      />
    </FormProvider>
  );
}

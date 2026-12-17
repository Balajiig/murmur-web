"use client";

import { InfoIcon, MessageCircleIcon } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/app/page-header";
import { EmptyState, ErrorState } from "@/components/app/states";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { PlatformIcon } from "@/components/platform-icon";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { accountInfo } from "@/lib/accounts";
import { useRules, useUpdateRule } from "@/lib/api/hooks/rules";
import type { Schema } from "@/lib/api/types";
import { triggerLabels } from "@/lib/comment-rules";

type Rule = NonNullable<ReturnType<typeof useRules>["data"]>[number];

export function RulesScreen() {
  const rules = useRules();
  const update = useUpdateRule();
  const [goingAuto, setGoingAuto] = useState<Rule | null>(null);
  const [switchingOn, setSwitchingOn] = useState<Rule | null>(null);

  const change = (rule: Rule, changes: Schema<"CommentRuleUpdate">, done: string) =>
    update.mutate(
      { id: rule.id, ...changes },
      {
        onSuccess: () => toast.success(done),
        onError: (error) => toast.error(error.message),
      },
    );

  return (
    <>
      <PageHeader
        title="Auto-comments"
        description="Rules that draft replies to comments on your own posts. New rules start in review mode, so you approve every reply before it is sent."
      />
      {rules.isError ? (
        <div className="rounded-xl border bg-card">
          <ErrorState
            message="We could not load your rules."
            onRetry={() => void rules.refetch()}
          />
        </div>
      ) : rules.isPending ? (
        <div className="space-y-4" aria-busy>
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-40 rounded-xl" />
          ))}
        </div>
      ) : rules.data.length === 0 ? (
        <div className="rounded-xl border bg-card">
          <EmptyState
            icon={MessageCircleIcon}
            title="No rules yet"
            text="Rules reply to comments on your own posts, in review mode until you choose otherwise."
          />
        </div>
      ) : (
        <ul className="space-y-4">
          {rules.data.map((rule) => (
            <li key={rule.id}>
              <RuleCard
                rule={rule}
                onActive={(active) =>
                  active
                    ? setSwitchingOn(rule)
                    : change(rule, { active: false }, `${rule.name} is off`)
                }
                onApproval={(automatic) =>
                  automatic
                    ? setGoingAuto(rule)
                    : change(rule, { approval: "review" }, `${rule.name} now waits for your review`)
                }
              />
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={switchingOn !== null}
        onOpenChange={(open) => !open && setSwitchingOn(null)}
        title={switchingOn ? `Switch on ${switchingOn.name}?` : "Switch on this rule?"}
        description={switchingOn ? switchOnText(switchingOn) : ""}
        confirmLabel="Switch on"
        onConfirm={() => {
          if (switchingOn) change(switchingOn, { active: true }, `${switchingOn.name} is on`);
        }}
      />
      <ConfirmDialog
        open={goingAuto !== null}
        onOpenChange={(open) => !open && setGoingAuto(null)}
        title={goingAuto ? `Send replies from ${goingAuto.name} automatically?` : "Send replies automatically?"}
        description="Murmur will send this rule's replies without asking you first, within its hourly cap and random delay. You can switch back to review at any time."
        confirmLabel="Send automatically"
        onConfirm={() => {
          if (goingAuto) {
            change(goingAuto, { approval: "auto" }, `${goingAuto.name} now replies automatically`);
          }
        }}
      />
    </>
  );
}

interface RuleCardProps {
  rule: Rule;
  onActive: (active: boolean) => void;
  onApproval: (automatic: boolean) => void;
}

function RuleCard({ rule, onActive, onApproval }: RuleCardProps) {
  const id = useId();
  const onX = rule.platforms.includes("x");
  const [shortest, longest] = rule.limits.delay_seconds;

  return (
    <article aria-labelledby={`${id}-name`} className="rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id={`${id}-name`} className="font-semibold">
              {rule.name}
            </h2>
            <Badge variant={rule.approval === "auto" ? "default" : "secondary"}>
              {rule.approval === "auto" ? "Automatic" : "Review"}
            </Badge>
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            {rule.platforms.map((platform) => (
              <span key={platform} className="inline-flex items-center gap-1.5">
                <PlatformIcon platform={platform} className="size-4" />
                {accountInfo[platform].label}
              </span>
            ))}
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <Switch aria-label="Rule on" checked={rule.active} onCheckedChange={onActive} />
          <span aria-hidden>{rule.active ? "On" : "Off"}</span>
        </label>
      </div>

      <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <Detail term="Replies to" value={triggerLabels[rule.trigger]} />
        <Detail term="When" value={matchText(rule.match)} />
        <Detail
          term="Limits"
          value={`${rule.limits.max_per_hour} an hour, ${duration(shortest)}–${duration(longest)} delay`}
        />
        {rule.limits.max_replies_per_interaction !== undefined && (
          <Detail
            term="Per conversation"
            value={`${rule.limits.max_replies_per_interaction} reply`}
          />
        )}
      </dl>

      {onX && (
        <p className="mt-4 flex gap-2 rounded-lg bg-accent p-3 text-sm">
          <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-primary-hover" />
          <span>
            On X, Murmur only replies once to people who replied to your post or
            mentioned you first. X may require your account to carry the
            &ldquo;Automated&rdquo; label when replies are sent for you.
          </span>
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <label className="flex items-center gap-2 text-sm">
          <Switch
            checked={rule.approval === "auto"}
            onCheckedChange={onApproval}
          />
          Send replies without my review
        </label>
        <p className="text-sm text-muted-foreground">
          {rule.approval === "auto"
            ? "Replies are sent automatically, within the limits."
            : "Each reply waits in your inbox for approval."}
        </p>
      </div>
    </article>
  );
}

function Detail({ term, value }: { term: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground">{term}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}

/** What switching a rule on will do, for the person to agree to. */
function switchOnText(rule: Rule) {
  const where = rule.platforms.map((platform) => accountInfo[platform].label).join(" and ");
  const what = triggerLabels[rule.trigger].toLowerCase();
  const how =
    rule.approval === "auto"
      ? "send them from your account without asking you first"
      : "wait for you to approve each one before it is sent";
  return `Murmur will read ${what} on ${where}, draft replies from your account, and ${how}. It stays within ${rule.limits.max_per_hour} replies an hour and stops replying to anyone who asks it to. You can switch the rule off at any time.`;
}

function duration(seconds: number) {
  return seconds < 60 ? `${seconds} s` : `${Math.round(seconds / 60)} min`;
}

function matchText(match: Schema<"RuleMatch">) {
  if (match.type === "question") return "It is a question";
  if (match.type === "any") return "Any message";
  return `It mentions ${match.keywords.map((word) => `“${word}”`).join(", ")}`;
}

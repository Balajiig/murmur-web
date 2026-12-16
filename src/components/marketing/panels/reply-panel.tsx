"use client";

import { CheckIcon, SparklesIcon } from "lucide-react";
import { useState } from "react";

import { ExampleNote } from "@/components/marketing/panels/browser-frame";
import { PlatformChip } from "@/components/platform-chip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type Decision = "approved" | "skipped" | null;

export function ReplyPanel() {
  const [decision, setDecision] = useState<Decision>(null);

  return (
    <div className="rounded-xl border bg-card p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <PlatformChip platform="instagram">On your post: 5 tips</PlatformChip>
        <Badge variant="secondary">Rule: Questions</Badge>
      </div>
      <div className="mt-5 max-w-sm rounded-2xl rounded-tl-sm bg-muted px-4 py-3">
        <p className="text-sm font-medium">A follower asks</p>
        <p className="mt-1">Does this work for a two-person team?</p>
      </div>
      <div className="mt-4 ml-auto max-w-sm rounded-2xl rounded-tr-sm bg-accent px-4 py-3">
        <p className="flex items-center gap-1.5 text-sm font-medium">
          <SparklesIcon aria-hidden className="size-3.5" />
          Drafted reply
        </p>
        <p className="mt-1">
          It does. Start with one post a week and let the calendar fill up from
          there.
        </p>
      </div>
      <div className="mt-5 flex min-h-10 flex-wrap items-center justify-end gap-2">
        <p role="status" className="mr-auto flex items-center gap-1.5 text-sm">
          {decision === "approved" && (
            <>
              <CheckIcon aria-hidden className="size-4" /> Reply queued
            </>
          )}
          {decision === "skipped" && "Skipped. Nothing is sent."}
          {decision === null && (
            <span className="text-muted-foreground">Waiting for you</span>
          )}
        </p>
        {decision === null ? (
          <>
            <Button variant="outline" onClick={() => setDecision("skipped")}>
              Skip
            </Button>
            <Button onClick={() => setDecision("approved")}>Approve</Button>
          </>
        ) : (
          <Button variant="outline" onClick={() => setDecision(null)}>
            Undo
          </Button>
        )}
      </div>
      <ExampleNote className="mt-4" />
    </div>
  );
}

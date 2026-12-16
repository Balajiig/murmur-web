"use client";

import { useState } from "react";

import { ExampleNote } from "@/components/marketing/panels/browser-frame";
import { PlatformIcon } from "@/components/platform-icon";
import { Textarea } from "@/components/ui/textarea";
import { platformInfo, platforms, type Platform } from "@/lib/platforms";

const starter =
  "We rebuilt our onboarding from scratch. Setup now takes minutes, and here is what we learned on the way.";

const adapt: Record<Platform, (text: string) => string> = {
  instagram: (text) => `${text}\n\n#buildinpublic #startup`,
  linkedin: (text) => `${text}\n\nWhat would you have done differently?`,
  youtube: (text) => `${text}\n\nChapters and links below.`,
};

const format = new Intl.NumberFormat("en-IN");

export function AdaptPanel() {
  const [text, setText] = useState(starter);

  return (
    <div className="rounded-xl border bg-card p-4 sm:p-6">
      <label htmlFor="adapt-caption" className="text-sm font-medium">
        Your caption
      </label>
      <Textarea
        id="adapt-caption"
        value={text}
        maxLength={280}
        rows={3}
        onChange={(event) => setText(event.target.value)}
        className="mt-2 resize-none text-base"
      />
      <ul className="mt-4 grid gap-3">
        {platforms.map((platform) => {
          const { label, color, maxCaption } = platformInfo[platform];
          const version = adapt[platform](text);
          return (
            <li key={platform} className="rounded-lg border p-3">
              <div className="flex items-center justify-between gap-2 text-sm font-medium">
                <span className="flex items-center gap-2">
                  <span className="contents" style={{ color }}>
                    <PlatformIcon platform={platform} />
                  </span>
                  {label}
                </span>
                <span className="text-xs font-normal text-muted-foreground tabular-nums">
                  {format.format(version.length)} / {format.format(maxCaption)}
                </span>
              </div>
              <p className="mt-2 text-sm break-words whitespace-pre-line text-muted-foreground">
                {version}
              </p>
            </li>
          );
        })}
      </ul>
      <ExampleNote className="mt-4" />
    </div>
  );
}

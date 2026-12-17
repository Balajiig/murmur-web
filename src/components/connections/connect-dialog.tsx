"use client";

import { CheckIcon } from "lucide-react";

import { YouTubeNotice } from "@/components/connections/youtube-notice";
import { PlatformIcon } from "@/components/platform-icon";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { accountInfo, type AccountPlatform } from "@/lib/accounts";

interface ConnectDialogProps {
  platform: AccountPlatform | null;
  /** The privacy policy section about the platform. */
  policyHref: string;
  pending: boolean;
  onOpenChange: (open: boolean) => void;
  onContinue: (platform: AccountPlatform) => void;
}

/** Says what Murmur will do on the platform before its sign-in page opens. */
export function ConnectDialog({
  platform,
  policyHref,
  pending,
  onOpenChange,
  onContinue,
}: ConnectDialogProps) {
  const info = platform ? accountInfo[platform] : null;
  return (
    <Dialog open={platform !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        {platform && info && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-lg font-semibold">
                <span className="contents" style={{ color: info.color }}>
                  <PlatformIcon platform={platform} className="size-5" />
                </span>
                Connect {info.label}
              </DialogTitle>
              <DialogDescription>
                {info.label} will ask you to sign in and allow Murmur access to
                your {info.accountKind}. With that access, Murmur will:
              </DialogDescription>
            </DialogHeader>
            <ul className="space-y-2">
              {info.uses.map((use) => (
                <li key={use} className="flex gap-2">
                  <CheckIcon
                    aria-hidden
                    className="mt-0.5 size-4 shrink-0 text-primary"
                  />
                  {use}
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground">
              Murmur only acts when you schedule a post or set a rule. You can
              disconnect at any time.{" "}
              <a
                href={policyHref}
                target="_blank"
                rel="noopener"
                className="text-foreground underline underline-offset-4"
              >
                How we handle {info.label} data
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
            {platform === "youtube" && (
              <YouTubeNotice className="rounded-lg border p-3" />
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <DialogClose render={<Button variant="outline" />}>
                Cancel
              </DialogClose>
              <Button disabled={pending} onClick={() => onContinue(platform)}>
                {pending ? "Opening…" : `Continue to ${info.label}`}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

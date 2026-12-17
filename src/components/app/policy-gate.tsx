"use client";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAcceptPolicy, useMe } from "@/lib/api/hooks/account";
import { logOut } from "@/lib/auth/session";

interface PolicyGateProps {
  /** The current privacy policy's lastUpdated date, YYYY-MM-DD. */
  version: string;
}

/**
 * Asks for the updated privacy policy to be accepted before the app can be
 * used again. It cannot be dismissed: the choices are accept or log out.
 */
export function PolicyGate({ version }: PolicyGateProps) {
  const { data: me } = useMe();
  const accept = useAcceptPolicy();
  const accepted = me?.policy_version_accepted ?? "";
  // Dates as YYYY-MM-DD sort as text.
  const outdated = Boolean(me && version && accepted < version);

  return (
    <Dialog open={outdated} disablePointerDismissal onOpenChange={() => {}}>
      <DialogContent showCloseButton={false} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            We have updated our Privacy Policy
          </DialogTitle>
          <DialogDescription>
            Please read what has changed. To keep using Murmur, accept the
            updated policy.
          </DialogDescription>
        </DialogHeader>
        <p>
          <a
            href="/privacy"
            target="_blank"
            rel="noopener"
            className="font-medium text-primary-strong underline underline-offset-4"
          >
            Read the Privacy Policy
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            variant="outline"
            onClick={() =>
              logOut().catch(() =>
                toast.error("We could not log you out. Please try again."),
              )
            }
          >
            Log out
          </Button>
          <Button
            disabled={accept.isPending}
            onClick={() => accept.mutate(version)}
          >
            {accept.isPending ? "Saving…" : "Accept and continue"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

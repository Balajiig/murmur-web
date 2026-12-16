"use client";

import { useState } from "react";

import { AuthHeading } from "@/components/auth/auth-heading";
import { ButtonLink } from "@/components/button-link";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { defaultAppPath } from "@/lib/auth/next-path";
import { verifyEmail } from "@/lib/auth/session";

/**
 * Waits for a click instead of confirming on arrival. Mail scanners open links
 * too, and would use up the one-time token before the person does.
 */
export function VerifyEmail({ token }: { token: string }) {
  const [state, setState] = useState<"ready" | "sending" | "done">("ready");
  const [error, setError] = useState<string | null>(null);

  const confirm = async () => {
    setState("sending");
    setError(null);
    try {
      await verifyEmail({ token });
      setState("done");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Please try again.");
      setState("ready");
    }
  };

  if (state === "done") {
    return (
      <div role="status">
        <AuthHeading title="Email confirmed">
          Thank you. You are all set.
        </AuthHeading>
        <ButtonLink href={defaultAppPath} size="lg" className="w-full">
          Open Murmur
        </ButtonLink>
      </div>
    );
  }

  return (
    <>
      <AuthHeading title="Confirm your email">
        One click and this address is yours on Murmur.
      </AuthHeading>
      <div className="space-y-5">
        <FieldError>{error}</FieldError>
        <Button
          size="lg"
          className="w-full"
          disabled={state === "sending"}
          onClick={confirm}
        >
          {state === "sending" ? "Confirming…" : "Confirm my email"}
        </Button>
      </div>
    </>
  );
}

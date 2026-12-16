"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { AuthHeading } from "@/components/auth/auth-heading";
import { TextField } from "@/components/auth/text-field";
import { ButtonLink } from "@/components/button-link";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { ApiError } from "@/lib/api/errors";
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from "@/lib/auth/schemas";
import { resetPassword } from "@/lib/auth/session";

export function ResetPasswordForm({ token }: { token: string }) {
  const [done, setDone] = useState(false);
  const [badLink, setBadLink] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirm: "" },
  });

  const submit = handleSubmit(async ({ password }) => {
    try {
      await resetPassword({ token, password });
      setDone(true);
    } catch (error) {
      setBadLink(error instanceof ApiError && error.status === 400);
      setError("root", {
        message: error instanceof Error ? error.message : "Please try again.",
      });
    }
  });

  if (done) {
    return (
      <div role="status">
        <AuthHeading title="Password changed">
          You have been logged out everywhere. Log in with your new password.
        </AuthHeading>
        <ButtonLink href="/login" size="lg" className="w-full">
          Log in
        </ButtonLink>
      </div>
    );
  }

  return (
    <>
      <AuthHeading title="Set a new password" />
      <form method="post" onSubmit={submit} noValidate className="space-y-5">
        <TextField
          label="New password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters"
          error={errors.password?.message}
          registration={register("password")}
        />
        <TextField
          label="Repeat the password"
          type="password"
          autoComplete="new-password"
          error={errors.confirm?.message}
          registration={register("confirm")}
        />
        {errors.root && (
          <FieldError>
            {errors.root.message}{" "}
            {badLink && (
              <Link
                href="/forgot-password"
                className="underline underline-offset-4"
              >
                Get a new link
              </Link>
            )}
          </FieldError>
        )}
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Saving…" : "Save the new password"}
        </Button>
      </form>
    </>
  );
}

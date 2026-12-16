"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { AuthHeading } from "@/components/auth/auth-heading";
import { MockEmailNote } from "@/components/auth/mock-email-note";
import { TextField } from "@/components/auth/text-field";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from "@/lib/auth/schemas";
import { requestPasswordReset } from "@/lib/auth/session";

export function ForgotPasswordForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await requestPasswordReset(values);
      setSentTo(values.email);
    } catch (error) {
      setError("root", {
        message: error instanceof Error ? error.message : "Please try again.",
      });
    }
  });

  if (sentTo) {
    return (
      <div role="status">
        <AuthHeading title="Check your inbox">
          If <span className="text-foreground">{sentTo}</span> has a Murmur
          account, a link to set a new password is on its way.
        </AuthHeading>
        <Button variant="outline" onClick={() => setSentTo(null)}>
          Use a different email
        </Button>
        <MockEmailNote />
      </div>
    );
  }

  return (
    <>
      <AuthHeading title="Forgot your password?">
        Enter your email and we will send you a link to set a new one.
      </AuthHeading>
      <form method="post" onSubmit={submit} noValidate className="space-y-5">
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          registration={register("email")}
        />
        <FieldError>{errors.root?.message}</FieldError>
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Sending…" : "Send the link"}
        </Button>
      </form>
    </>
  );
}

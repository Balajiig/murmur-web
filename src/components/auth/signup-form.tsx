"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId } from "react";
import { useForm } from "react-hook-form";

import { TextField } from "@/components/auth/text-field";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import type { Schema } from "@/lib/api/types";
import { defaultAppPath } from "@/lib/auth/next-path";
import { signupSchema, type SignupValues } from "@/lib/auth/schemas";
import { signUp } from "@/lib/auth/session";
import { plans } from "@/config/pricing";

/** The plan and billing cycle picked on the pricing page, if any. */
function readChoice(): Pick<Schema<"SignupRequest">, "plan" | "cycle"> {
  const params = new URLSearchParams(window.location.search);
  const plan = plans.find((item) => item.id === params.get("plan"));
  if (!plan) return {};
  return {
    plan: plan.id,
    // Pricing links send ?billing=; older links sent ?cycle=.
    cycle:
      (params.get("billing") ?? params.get("cycle")) === "yearly"
        ? "yearly"
        : "monthly",
  };
}

interface SignupFormProps {
  /** The privacy policy's lastUpdated date, stored with the user's consent. */
  policyVersion: string;
}

export function SignupForm({ policyVersion }: SignupFormProps) {
  const consentId = useId();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      workspace_name: "",
      password: "",
      agreed: false,
    },
  });

  const submit = handleSubmit(async (values) => {
    try {
      const { name, email, workspace_name, password } = values;
      await signUp({
        name,
        email,
        workspace_name,
        password,
        ...readChoice(),
        accepted_policy_version: policyVersion,
      });
      router.replace(defaultAppPath);
    } catch (error) {
      setError("root", {
        message: error instanceof Error ? error.message : "Please try again.",
      });
    }
  });

  return (
    <form method="post" onSubmit={submit} noValidate className="space-y-5">
      <TextField
        label="Your name"
        autoComplete="name"
        error={errors.name?.message}
        registration={register("name")}
      />
      <TextField
        label="Work email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        registration={register("email")}
      />
      <TextField
        label="Workspace name"
        autoComplete="organization"
        hint="Usually your company or brand"
        error={errors.workspace_name?.message}
        registration={register("workspace_name")}
      />
      <TextField
        label="Password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters"
        error={errors.password?.message}
        registration={register("password")}
      />
      <Field data-invalid={Boolean(errors.agreed)}>
        <div className="flex items-start gap-3">
          <input
            id={consentId}
            type="checkbox"
            aria-invalid={Boolean(errors.agreed)}
            aria-describedby={errors.agreed ? `${consentId}-error` : undefined}
            className="mt-0.5 size-5 shrink-0 accent-primary-strong"
            {...register("agreed")}
          />
          <label htmlFor={consentId} className="text-sm leading-6">
            I agree to the{" "}
            <Link
              href="/terms"
              target="_blank"
              rel="noopener"
              className="underline underline-offset-4"
            >
              Terms of Service
              <span className="sr-only"> (opens in a new tab)</span>
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy"
              target="_blank"
              rel="noopener"
              className="underline underline-offset-4"
            >
              Privacy Policy
              <span className="sr-only"> (opens in a new tab)</span>
            </Link>
          </label>
        </div>
        <FieldError id={`${consentId}-error`}>{errors.agreed?.message}</FieldError>
      </Field>
      <FieldError>{errors.root?.message}</FieldError>
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Creating your workspace…" : "Start free trial"}
      </Button>
    </form>
  );
}

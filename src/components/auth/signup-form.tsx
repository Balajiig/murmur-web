"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { TextField } from "@/components/auth/text-field";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import type { Schema } from "@/lib/api/types";
import { defaultAppPath } from "@/lib/auth/next-path";
import { signupSchema, type SignupValues } from "@/lib/auth/schemas";
import { signUp } from "@/lib/auth/session";
import { plans } from "@/lib/plans";

/** The plan and billing cycle picked on the pricing page, if any. */
function readChoice(): Pick<Schema<"SignupRequest">, "plan" | "cycle"> {
  const params = new URLSearchParams(window.location.search);
  const plan = plans.find((item) => item.id === params.get("plan"));
  if (!plan) return {};
  return {
    plan: plan.id,
    cycle: params.get("cycle") === "yearly" ? "yearly" : "monthly",
  };
}

export function SignupForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", email: "", workspace_name: "", password: "" },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await signUp({ ...values, ...readChoice() });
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
      <FieldError>{errors.root?.message}</FieldError>
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Creating your workspace…" : "Start free trial"}
      </Button>
      <p className="text-sm text-muted-foreground">
        By creating an account you agree to the{" "}
        <Link href="/terms" className="text-foreground underline underline-offset-4">
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="text-foreground underline underline-offset-4">
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  );
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

import { TextField } from "@/components/auth/text-field";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { safeNextPath } from "@/lib/auth/next-path";
import { loginSchema, type LoginValues } from "@/lib/auth/schemas";
import { logIn } from "@/lib/auth/session";
import { mockingEnabled } from "@/lib/env";
import { demoPassword, demoUser } from "@/mocks/token";

export function LoginForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  // "Start free" links here with ?demo=1 until launch.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (mockingEnabled && params.get("demo") === "1") {
      reset({ email: demoUser.email, password: demoPassword });
    }
  }, [reset]);

  const submit = handleSubmit(async (values) => {
    try {
      await logIn(values);
      const next = new URLSearchParams(window.location.search).get("next");
      router.replace(safeNextPath(next));
    } catch (error) {
      setError("root", {
        message: error instanceof Error ? error.message : "Please try again.",
      });
    }
  });

  return (
    // POST keeps the password out of the address if scripts have not loaded.
    <form method="post" onSubmit={submit} noValidate className="space-y-5">
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        registration={register("email")}
      />
      <TextField
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        registration={register("password")}
      />
      <p className="-mt-2 text-right text-sm">
        <Link href="/forgot-password" className="underline underline-offset-4">
          Forgot password?
        </Link>
      </p>
      <FieldError>{errors.root?.message}</FieldError>
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Logging in…" : "Log in"}
      </Button>
    </form>
  );
}

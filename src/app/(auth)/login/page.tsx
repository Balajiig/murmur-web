import type { Metadata } from "next";
import Link from "next/link";

import { LoginForm } from "@/components/auth/login-form";
import { mockingEnabled } from "@/lib/env";
import { demoPassword, demoUser } from "@/mocks/token";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to your Murmur workspace.",
};

export default function LoginPage() {
  return (
    <>
      <h1 className="font-display text-3xl tracking-display">Welcome back</h1>
      <p className="mt-2 mb-8 text-muted-foreground">
        New to Murmur?{" "}
        <Link href="/signup" className="text-foreground underline underline-offset-4">
          Start a free trial
        </Link>
      </p>
      <LoginForm />
      {mockingEnabled && (
        <p className="mt-6 rounded-lg bg-muted p-3 text-sm">
          Mock mode. Use <code className="whitespace-nowrap">{demoUser.email}</code> and{" "}
          <code className="whitespace-nowrap">{demoPassword}</code>.
        </p>
      )}
    </>
  );
}

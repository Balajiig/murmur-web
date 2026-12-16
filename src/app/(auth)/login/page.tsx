import type { Metadata } from "next";
import Link from "next/link";

import { AuthHeading } from "@/components/auth/auth-heading";
import { LoginForm } from "@/components/auth/login-form";
import { mockingEnabled } from "@/lib/env";
import { demoEditor, demoPassword, demoUser } from "@/mocks/token";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to your Murmur workspace.",
};

export default function LoginPage() {
  return (
    <>
      <AuthHeading title="Welcome back">
        New to Murmur?{" "}
        <Link href="/signup" className="text-foreground underline underline-offset-4">
          Start a free trial
        </Link>
      </AuthHeading>
      <LoginForm />
      {mockingEnabled && (
        <p className="mt-6 rounded-lg bg-muted p-3 text-sm">
          Mock mode. Use <code className="whitespace-nowrap">{demoUser.email}</code> and{" "}
          <code className="whitespace-nowrap">{demoPassword}</code>. To see an
          editor who needs approval, use{" "}
          <code className="whitespace-nowrap">{demoEditor.email}</code>.
        </p>
      )}
    </>
  );
}

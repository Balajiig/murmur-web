import type { Metadata } from "next";
import Link from "next/link";

import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Forgot your password?",
  description: "Get a link to set a new Murmur password.",
};

export default function ForgotPasswordPage() {
  return (
    <>
      <ForgotPasswordForm />
      <p className="mt-6 text-muted-foreground">
        <Link
          href="/login"
          className="text-foreground underline underline-offset-4"
        >
          Back to log in
        </Link>
      </p>
    </>
  );
}

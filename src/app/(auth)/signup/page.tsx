import type { Metadata } from "next";
import Link from "next/link";

import { AuthHeading } from "@/components/auth/auth-heading";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "Start your free trial",
  description:
    "Create a Murmur workspace and plan, publish and automate from one place.",
};

export default function SignupPage() {
  return (
    <>
      <AuthHeading title="Start your free trial">
        Already have an account?{" "}
        <Link href="/login" className="text-foreground underline underline-offset-4">
          Log in
        </Link>
      </AuthHeading>
      <SignupForm />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";

import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "Start your free trial",
  description:
    "Create a Murmur workspace and plan, publish and automate from one place.",
};

export default function SignupPage() {
  return (
    <>
      <h1 className="font-display text-3xl tracking-display">
        Start your free trial
      </h1>
      <p className="mt-2 mb-8 text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="text-foreground underline underline-offset-4">
          Log in
        </Link>
      </p>
      <SignupForm />
    </>
  );
}

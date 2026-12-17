import type { Metadata } from "next";
import Link from "next/link";

import { AuthHeading } from "@/components/auth/auth-heading";
import { SignupForm } from "@/components/auth/signup-form";
import { ButtonLink } from "@/components/button-link";
import { getPolicyVersion } from "@/lib/legal";
import { siteLive, startHref } from "@/lib/site";

export const metadata: Metadata = {
  title: siteLive ? "Start your free trial" : "Accounts open at launch",
  description:
    "Create a Murmur workspace and plan, publish and automate from one place.",
};

export default function SignupPage() {
  if (!siteLive) {
    return (
      <>
        <AuthHeading title="Accounts open at launch">
          Murmur is launching soon. Until then you can look around the app with
          demo data.
        </AuthHeading>
        <ButtonLink href={startHref} size="lg" className="w-full">
          Try the demo
        </ButtonLink>
      </>
    );
  }
  return (
    <>
      <AuthHeading title="Start your free trial">
        Already have an account?{" "}
        <Link href="/login" className="text-foreground underline underline-offset-4">
          Log in
        </Link>
      </AuthHeading>
      <SignupForm policyVersion={getPolicyVersion()} />
    </>
  );
}

import { AuthHeading } from "@/components/auth/auth-heading";
import { ButtonLink } from "@/components/button-link";

interface BrokenLinkProps {
  href: string;
  action: string;
}

/** For an emailed link that arrives without its token. */
export function BrokenLink({ href, action }: BrokenLinkProps) {
  return (
    <>
      <AuthHeading title="This link is not complete">
        Copy the whole link from the email and open it again.
      </AuthHeading>
      <ButtonLink href={href} size="lg" className="w-full">
        {action}
      </ButtonLink>
    </>
  );
}

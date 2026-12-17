/** Google requires this wherever someone connects YouTube. */
export function YouTubeNotice({ className }: { className?: string }) {
  const link = "underline underline-offset-4";
  return (
    <div className={className}>
      <p>
        Murmur uses YouTube API Services. By connecting, you agree to the{" "}
        <a
          href="https://www.youtube.com/t/terms"
          target="_blank"
          rel="noopener"
          className={link}
        >
          YouTube Terms of Service
          <span className="sr-only"> (opens in a new tab)</span>
        </a>{" "}
        and the{" "}
        <a
          href="https://policies.google.com/privacy"
          target="_blank"
          rel="noopener"
          className={link}
        >
          Google Privacy Policy
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        .
      </p>
      <p className="mt-2">
        Revoke access anytime at{" "}
        <a
          href="https://security.google.com/settings/security/permissions"
          target="_blank"
          rel="noopener"
          className={`${link} break-all`}
        >
          https://security.google.com/settings/security/permissions
        </a>
        .
      </p>
    </div>
  );
}

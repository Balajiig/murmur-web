/** Shown on every page until launch. */
export function PreviewBanner() {
  return (
    <p
      role="note"
      className="border-b bg-accent px-4 py-2 text-center text-sm text-accent-foreground"
    >
      Preview: Murmur is launching soon. The app runs on demo data.
    </p>
  );
}

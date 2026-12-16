import { mockingEnabled } from "@/lib/env";

/** Mock mode sends no email, so say where the link went. */
export function MockEmailNote() {
  if (!mockingEnabled) return null;
  return (
    <p className="mt-6 rounded-lg bg-muted p-3 text-sm">
      Mock mode. The link is printed in the terminal that runs the app.
    </p>
  );
}

import { cn } from "@/lib/utils";

/** A plain browser window around a product preview. */
export function BrowserFrame({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn("overflow-hidden rounded-xl border bg-card", className)}
    >
      <div className="flex h-10 items-center gap-1.5 border-b bg-muted px-4">
        <span className="size-2.5 rounded-full bg-foreground/15" />
        <span className="size-2.5 rounded-full bg-foreground/15" />
        <span className="size-2.5 rounded-full bg-foreground/15" />
      </div>
      {children}
    </div>
  );
}

export function ExampleNote({ className }: { className?: string }) {
  return (
    <p className={cn("text-xs text-muted-foreground", className)}>
      Example data
    </p>
  );
}

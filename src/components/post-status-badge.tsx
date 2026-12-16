import { statusInfo, type PostStatus } from "@/lib/post-status";
import { cn } from "@/lib/utils";

export function StatusDot({
  status,
  className,
}: {
  status: PostStatus;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "size-2 shrink-0 rounded-full",
        statusInfo[status].dot,
        className,
      )}
    />
  );
}

export function PostStatusBadge({ status }: { status: PostStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap">
      <StatusDot status={status} />
      {statusInfo[status].label}
    </span>
  );
}

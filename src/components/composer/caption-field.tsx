import { useId } from "react";

import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const format = new Intl.NumberFormat("en-IN");

interface CaptionFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Shows a live counter. */
  max?: number;
  hint?: string;
  error?: string;
  action?: React.ReactNode;
}

export function CaptionField({
  label,
  value,
  onChange,
  max,
  hint,
  error,
  action,
}: CaptionFieldProps) {
  const id = useId();
  const over = max !== undefined && value.length > max;
  return (
    <div>
      <div className="mb-2 flex min-h-8 flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        {action}
      </div>
      <Textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error) || over}
        aria-describedby={`${id}-note ${id}-count`}
        className="max-h-96 min-h-32 bg-background px-3 text-base md:text-sm"
      />
      <div className="mt-2 flex justify-between gap-4 text-sm text-muted-foreground">
        <p
          id={`${id}-note`}
          role={error ? "alert" : undefined}
          className={cn(error && "text-destructive")}
        >
          {error ?? hint}
        </p>
        {max !== undefined && (
          <p
            id={`${id}-count`}
            className={cn(
              "shrink-0 tabular-nums",
              over && "font-medium text-destructive",
            )}
          >
            {format.format(value.length)} / {format.format(max)}
          </p>
        )}
      </div>
    </div>
  );
}

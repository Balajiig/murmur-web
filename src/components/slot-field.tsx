import { useId } from "react";

import { Input } from "@/components/ui/input";
import type { Slot } from "@/lib/zoned-time";

interface SlotFieldProps {
  legend: string;
  value: Slot;
  onChange: (value: Slot) => void;
  /** Earliest day, yyyy-MM-dd. */
  min?: string;
  timeZone: string;
  error?: string;
  /** Sits beside the time zone. */
  action?: React.ReactNode;
}

/** The browser's own date and time pickers, which suit phones and keyboards. */
export function SlotField({
  legend,
  value,
  onChange,
  min,
  timeZone,
  error,
  action,
}: SlotFieldProps) {
  const id = useId();
  return (
    <fieldset
      aria-describedby={`${id}-note`}
      className="min-w-0"
    >
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className="flex gap-2">
        <Input
          type="date"
          aria-label={`${legend}: date`}
          aria-invalid={Boolean(error)}
          value={value.date}
          min={min}
          onChange={(event) => onChange({ ...value, date: event.target.value })}
          className="flex-[3] bg-background"
        />
        <Input
          type="time"
          aria-label={`${legend}: time`}
          aria-invalid={Boolean(error)}
          value={value.time}
          onChange={(event) => onChange({ ...value, time: event.target.value })}
          className="flex-[2] bg-background"
        />
      </div>
      <div className="mt-2 flex items-center justify-between gap-4 text-sm">
        <p
          id={`${id}-note`}
          role={error ? "alert" : undefined}
          className={error ? "text-destructive" : "text-muted-foreground"}
        >
          {error ?? `${timeZone.replaceAll("_", " ")} time`}
        </p>
        {action}
      </div>
    </fieldset>
  );
}

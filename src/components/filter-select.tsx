"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface FilterSelectProps<Value extends string> {
  /** Read out by screen readers. */
  label: string;
  /** The option for "no choice", stored as an empty string. */
  anyLabel: string;
  value: Value | "";
  onChange: (value: Value | "") => void;
  options: { value: Value; label: string }[];
  id?: string;
  className?: string;
}

export function FilterSelect<Value extends string>({
  label,
  anyLabel,
  value,
  onChange,
  options,
  id,
  className,
}: FilterSelectProps<Value>) {
  const items: { value: Value | ""; label: string }[] = [
    { value: "", label: anyLabel },
    ...options,
  ];
  return (
    <Select<Value | "">
      items={items}
      value={value}
      onValueChange={(next) => onChange(next ?? "")}
    >
      <SelectTrigger
        id={id}
        aria-label={label}
        className={cn("max-w-full min-w-0 bg-background px-3", className)}
      >
        <SelectValue className="truncate" />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} align="start" className="w-auto">
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value} className="py-2">
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

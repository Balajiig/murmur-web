"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface ChoiceToggleProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: React.ReactNode }[];
  onChange: (value: T) => void;
}

/** A pill-shaped segmented control. Arrow keys move between the options. */
export function ChoiceToggle<T extends string>({
  label,
  value,
  options,
  onChange,
}: ChoiceToggleProps<T>) {
  return (
    <ToggleGroup
      aria-label={label}
      value={[value]}
      onValueChange={(next) => {
        // Pressing the selected option again would leave nothing selected.
        const [picked] = next as T[];
        if (picked && picked !== value) onChange(picked);
      }}
      spacing={0}
      className="rounded-full border bg-background p-1"
    >
      {options.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          className="h-9 gap-2 rounded-full! px-4 text-muted-foreground hover:bg-accent/60 hover:text-foreground focus-visible:ring-ring aria-pressed:bg-accent aria-pressed:text-foreground data-pressed:bg-accent data-pressed:text-foreground"
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

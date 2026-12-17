"use client";

import { useState } from "react";

import type { PriceView } from "@/lib/pricing";
import { cn } from "@/lib/utils";

interface PriceTagProps {
  price: PriceView;
  size?: "lg" | "sm";
  className?: string;
}

/**
 * The price per month and how it is billed. Only the number moves when it
 * changes, and not at all with reduced motion. The note keeps two lines of
 * room, so cards do not change height.
 */
export function PriceTag({ price, size = "lg", className }: PriceTagProps) {
  const [first] = useState(price.amount);
  return (
    <div className={className}>
      <p className="flex items-baseline gap-1">
        <span
          key={price.amount}
          aria-hidden
          className={cn(
            "font-display tracking-display tabular-nums",
            size === "lg" ? "text-[44px] leading-none" : "text-2xl leading-tight",
            price.amount !== first && "animate-price-in motion-reduce:animate-none",
          )}
        >
          {price.amount}
        </span>
        <span aria-hidden className="text-muted-foreground">
          /mo
        </span>
        <span className="sr-only">{price.spoken}</span>
      </p>
      <p
        aria-hidden
        className={cn(
          "mt-2 text-sm text-muted-foreground",
          size === "lg" && "min-h-10",
        )}
      >
        {price.note}
      </p>
    </div>
  );
}

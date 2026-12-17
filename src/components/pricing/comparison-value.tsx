import { CheckIcon } from "lucide-react";

const numbers = new Intl.NumberFormat("en-IN");

/** A check for true, a dash for false, otherwise the value itself. */
export function ComparisonValue({ value }: { value: boolean | string | number }) {
  if (value === true) {
    return (
      <>
        <CheckIcon aria-hidden className="inline size-4 text-primary" />
        <span className="sr-only">Included</span>
      </>
    );
  }
  if (value === false) {
    return (
      <>
        <span aria-hidden className="text-muted-foreground">
          –
        </span>
        <span className="sr-only">Not included</span>
      </>
    );
  }
  return <>{typeof value === "number" ? numbers.format(value) : value}</>;
}

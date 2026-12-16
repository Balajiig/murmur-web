import type { LucideIcon } from "lucide-react";

import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/app/states";

/** Holds a screen's place in the menu until its build phase. */
export function PlannedPage({
  title,
  icon,
  text,
  phase,
}: {
  title: string;
  icon: LucideIcon;
  text: string;
  phase: number;
}) {
  return (
    <>
      <PageHeader title={title} />
      <div className="rounded-xl border bg-card">
        <EmptyState icon={icon} title={`Coming in Phase ${phase}`} text={text} />
      </div>
    </>
  );
}

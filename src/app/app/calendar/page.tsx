import { CalendarDaysIcon } from "lucide-react";
import type { Metadata } from "next";

import { PlannedPage } from "@/components/app/planned-page";

export const metadata: Metadata = { title: "Calendar" };

export default function Page() {
  return (
    <PlannedPage
      title="Calendar"
      icon={CalendarDaysIcon}
      text="Plan the month across every platform and drag posts to new dates."
      phase={5}
    />
  );
}

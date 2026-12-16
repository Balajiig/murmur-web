import { ChartColumnIcon } from "lucide-react";
import type { Metadata } from "next";

import { PlannedPage } from "@/components/app/planned-page";

export const metadata: Metadata = { title: "Analytics" };

export default function Page() {
  return (
    <PlannedPage
      title="Analytics"
      icon={ChartColumnIcon}
      text="Engagement by platform, top posts and the best times to post."
      phase={8}
    />
  );
}

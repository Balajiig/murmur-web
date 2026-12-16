import { WorkflowIcon } from "lucide-react";
import type { Metadata } from "next";

import { PlannedPage } from "@/components/app/planned-page";

export const metadata: Metadata = { title: "GTM flows" };

export default function Page() {
  return (
    <PlannedPage
      title="GTM flows"
      icon={WorkflowIcon}
      text="Build automations that react to how your posts perform."
      phase={7}
    />
  );
}

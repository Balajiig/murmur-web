import { PlugIcon } from "lucide-react";
import type { Metadata } from "next";

import { PlannedPage } from "@/components/app/planned-page";

export const metadata: Metadata = { title: "Connections" };

export default function Page() {
  return (
    <PlannedPage
      title="Connections"
      icon={PlugIcon}
      text="Connect Instagram, LinkedIn and YouTube."
      phase={6}
    />
  );
}

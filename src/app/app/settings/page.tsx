import { SettingsIcon } from "lucide-react";
import type { Metadata } from "next";

import { PlannedPage } from "@/components/app/planned-page";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return (
    <PlannedPage
      title="Settings"
      icon={SettingsIcon}
      text="Manage your workspace, team and billing."
      phase={8}
    />
  );
}

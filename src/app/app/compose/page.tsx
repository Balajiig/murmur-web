import { PenLineIcon } from "lucide-react";
import type { Metadata } from "next";

import { PlannedPage } from "@/components/app/planned-page";

export const metadata: Metadata = { title: "Compose" };

export default function Page() {
  return (
    <PlannedPage
      title="Compose"
      icon={PenLineIcon}
      text="Write a post once and adapt it for each platform."
      phase={5}
    />
  );
}

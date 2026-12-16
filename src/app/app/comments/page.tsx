import { MessageCircleIcon } from "lucide-react";
import type { Metadata } from "next";

import { PlannedPage } from "@/components/app/planned-page";

export const metadata: Metadata = { title: "Auto-comments" };

export default function Page() {
  return (
    <PlannedPage
      title="Auto-comments"
      icon={MessageCircleIcon}
      text="Set reply rules and approve replies to comments on your own posts."
      phase={6}
    />
  );
}

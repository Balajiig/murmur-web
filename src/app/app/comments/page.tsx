import type { Metadata } from "next";

import { RulesScreen } from "@/components/comments/rules-screen";

export const metadata: Metadata = { title: "Auto-comments" };

export default function Page() {
  return <RulesScreen />;
}

import type { Metadata } from "next";
import { Suspense } from "react";

import { ConnectionsScreen } from "@/components/connections/connections-screen";
import { getPrivacySections } from "@/lib/legal";

export const metadata: Metadata = { title: "Connections" };

export default function Page() {
  return (
    <Suspense>
      <ConnectionsScreen policyLinks={getPrivacySections()} />
    </Suspense>
  );
}

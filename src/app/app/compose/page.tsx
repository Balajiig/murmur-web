import type { Metadata } from "next";
import { Suspense } from "react";

import { ComposerScreen } from "@/components/composer/composer-screen";

export const metadata: Metadata = { title: "Compose" };

export default function ComposePage() {
  return (
    <Suspense>
      <ComposerScreen />
    </Suspense>
  );
}

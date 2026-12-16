import { PageHeader } from "@/components/app/page-header";
import { StatCards } from "@/components/app/stat-cards";

// The up-next list, comment activity and quick actions come in Phase 8.
export default function OverviewPage() {
  return (
    <>
      <PageHeader title="Overview" />
      <StatCards />
    </>
  );
}

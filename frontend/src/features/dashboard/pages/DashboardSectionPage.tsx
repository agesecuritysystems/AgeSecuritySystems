// Reusable API-ready placeholder page for dashboard sections (zero demo data).

import DashboardEmptyPanel from "../components/DashboardEmptyPanel";
import DashboardSectionCard from "../components/DashboardSectionCard";

interface DashboardSectionPageProps {
  title: string;
  subtitle: string;
  emptyTitle: string;
  emptyDescription: string;
  endpointHint: string;
}

export default function DashboardSectionPage({
  title,
  subtitle,
  emptyTitle,
  emptyDescription,
  endpointHint,
}: DashboardSectionPageProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-white">
          {title}
        </h2>
        <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
      </div>

      <DashboardSectionCard
        title={title}
        subtitle="Ready for live backend integration — no demo data is displayed."
      >
        <DashboardEmptyPanel
          title={emptyTitle}
          description={emptyDescription}
          endpointHint={endpointHint}
        />
      </DashboardSectionCard>
    </div>
  );
}

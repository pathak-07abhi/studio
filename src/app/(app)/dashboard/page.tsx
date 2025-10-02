import OverviewCards from "@/components/dashboard/overview-cards";
import WellbeingChart from "@/components/dashboard/wellbeing-chart";
import ActivityFeed from "@/components/dashboard/activity-feed";
import InterventionsCard from "@/components/dashboard/interventions-card";

export default function DashboardPage() {
  return (
    <div className="grid gap-6">
      <OverviewCards />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <WellbeingChart />
        </div>
        <div className="lg:col-span-1">
          <ActivityFeed />
        </div>
      </div>
      <InterventionsCard />
    </div>
  );
}


"use client";

import OverviewCards from "@/components/dashboard/overview-cards";
import WellbeingChart from "@/components/dashboard/wellbeing-chart";
import ActivityFeed from "@/components/dashboard/activity-feed";
import InterventionsCard from "@/components/dashboard/interventions-card";
import { useRealtimeData } from "@/context/realtime-data-provider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const { hasMonitoringData } = useRealtimeData();

  return (
    <div className="grid gap-6">
      {!hasMonitoringData && (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>No Real-time Data</AlertTitle>
          <AlertDescription>
            To see your live dashboard, please visit the{" "}
            <Link href="/monitor" className="font-bold underline">
              Live Monitoring
            </Link>{" "}
            page and enable your camera and microphone.
          </AlertDescription>
        </Alert>
      )}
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

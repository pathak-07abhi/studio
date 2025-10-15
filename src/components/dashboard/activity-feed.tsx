
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useRealtimeData } from "@/context/realtime-data-provider";
import * as LucideIcons from "lucide-react";
import { formatDistanceToNow } from 'date-fns';

type IconName = keyof typeof LucideIcons;

const DynamicIcon = ({ name, ...props }: { name: string } & LucideIcons.LucideProps) => {
    const IconComponent = LucideIcons[name as IconName] as React.FC<LucideIcons.LucideProps>;

    if (!IconComponent || typeof IconComponent !== 'function') {
        // Fallback icon if the name is invalid or not a component
        return <LucideIcons.AlertCircle {...props} />;
    }

    return <IconComponent {...props} />;
};


export default function ActivityFeed() {
  const { activityFeed } = useRealtimeData();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>A log of your recent interactions and alerts.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activityFeed.length > 0 ? (
            activityFeed.map((activity) => (
              <div key={activity.id} className="flex items-start gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                  <DynamicIcon name={activity.icon} className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">{activity.title}</p>
                  <p className="text-sm text-muted-foreground font-semibold">{activity.description}</p>
                  <p className="text-xs text-muted-foreground pt-1 font-semibold">
                    {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center text-sm text-muted-foreground pt-4 font-semibold">
              No recent activity.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

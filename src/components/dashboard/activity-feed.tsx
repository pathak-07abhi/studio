import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { activityFeed } from "@/lib/data";
import * as LucideIcons from "lucide-react";

type IconName = keyof typeof LucideIcons;

const DynamicIcon = ({ name, ...props }: { name: string } & LucideIcons.LucideProps) => {
    const IconComponent = LucideIcons[name as IconName] as React.FC<LucideIcons.LucideProps>;

    if (!IconComponent) {
        // Fallback icon
        return <LucideIcons.AlertCircle {...props} />;
    }

    return <IconComponent {...props} />;
};


export default function ActivityFeed() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>A log of your recent interactions.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activityFeed.map((activity) => (
            <div key={activity.id} className="flex items-start gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                <DynamicIcon name={activity.icon} className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="flex-1">
                <p className="font-medium">{activity.title}</p>
                <p className="text-sm text-muted-foreground">{activity.description}</p>
                <p className="text-xs text-muted-foreground pt-1">{activity.timestamp}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

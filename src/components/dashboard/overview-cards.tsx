import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Smile, Frown, Meh, BarChart, Activity, Brain } from "lucide-react";
import { Badge } from "../ui/badge";

const overviewData = [
  {
    title: "Current Emotion",
    value: "Calm",
    icon: Smile,
    color: "text-green-500",
    bgColor: "bg-green-500/10",
  },
  {
    title: "Stress Level",
    value: "Low",
    icon: Activity,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
  },
  {
    title: "Well-being Score",
    value: "88/100",
    icon: BarChart,
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    title: "Focus State",
    value: "Optimal",
    icon: Brain,
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
  },
];

export default function OverviewCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {overviewData.map((item) => (
        <Card key={item.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{item.title}</CardTitle>
            <item.icon className={`h-5 w-5 text-muted-foreground ${item.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{item.value}</div>
            <p className="text-xs text-muted-foreground">
              Based on latest analysis
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

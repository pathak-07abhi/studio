
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Smile, Frown, Meh, BarChart, Activity, Brain, Info, AlertTriangle, Wind } from "lucide-react";
import { useRealtimeData } from "@/context/realtime-data-provider";

const getEmotionInfo = (emotionLabel?: string) => {
  if (!emotionLabel) {
    return { value: "N/A", icon: Meh, color: "text-muted-foreground" };
  }
  const lowerLabel = emotionLabel.toLowerCase();
  if (["happy", "peaceful", "calm", "focus"].includes(lowerLabel)) {
    return { value: emotionLabel, icon: Smile, color: "text-green-500" };
  }
  if (["anxious", "stress", "sad", "anger", "fear", "fatigued"].includes(lowerLabel)) {
    return { value: emotionLabel, icon: Frown, color: "text-destructive" };
  }
  return { value: emotionLabel, icon: Meh, color: "text-yellow-500" };
};

const getStressInfo = (stressScore?: number) => {
    if (stressScore === undefined || stressScore === null) {
      return { value: "N/A", icon: Meh, color: "text-muted-foreground" };
    }
    if (stressScore > 75) return { value: "High", icon: AlertTriangle, color: "text-destructive" };
    if (stressScore > 40) return { value: "Medium", icon: Info, color: "text-yellow-500" };
    return { value: "Low", icon: Wind, color: "text-blue-500" };
}

const getFocusInfo = (focusScore?: number) => {
    if (focusScore === undefined || focusScore === null) {
      return { value: "N/A", icon: Meh, color: "text-muted-foreground" };
    }
    if (focusScore > 75) return { value: "Optimal", icon: Brain, color: "text-primary" };
    if (focusScore > 40) return { value: "Good", icon: Brain, color: "text-blue-500" };
    return { value: "Wavering", icon: Brain, color: "text-yellow-500" };
}

export default function OverviewCards() {
  const { latestMetrics } = useRealtimeData();

  const emotionInfo = getEmotionInfo(latestMetrics.primaryEmotion?.label);
  const stressInfo = getStressInfo(latestMetrics.stress);
  const focusInfo = getFocusInfo(latestMetrics.focus);

  const overviewData = [
    {
      title: "Current Emotion",
      value: emotionInfo.value,
      icon: emotionInfo.icon,
      color: emotionInfo.color,
    },
    {
      title: "Stress Level",
      value: stressInfo.value,
      icon: stressInfo.icon,
      color: stressInfo.color,
    },
    {
      title: "Well-being Score",
      value: latestMetrics.wellBeing ? `${latestMetrics.wellBeing.toFixed(0)}/100` : 'N/A',
      icon: BarChart,
      color: "text-primary",
    },
    {
      title: "Focus State",
      value: focusInfo.value,
      icon: focusInfo.icon,
      color: focusInfo.color,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {overviewData.map((item) => (
        <Card key={item.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{item.title}</CardTitle>
            <item.icon className={`h-5 w-5 ${item.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{item.value}</div>
            <p className="text-xs text-muted-foreground font-semibold">
              {latestMetrics.timestamp ? 'Just now' : 'No recent analysis'}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

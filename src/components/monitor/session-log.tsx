
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useRealtimeData } from "@/context/realtime-data-provider";
import { ScrollArea } from "@/components/ui/scroll-area";
import * as LucideIcons from "lucide-react";
import { format } from "date-fns";

type IconName = keyof typeof LucideIcons;

const iconMap: { [key: string]: IconName } = {
  Happy: "Smile",
  Sad: "Frown",
  Angry: "Angry",
  Fear: "ShieldAlert",
  Surprise: "Sparkles",
  Disgust: "Frown",
  Neutral: "Meh",
  Stress: "BrainCircuit",
  Fatigue: "Battery",
  Focus: "Target",
  Calm: "Wind",
  Loneliness: "UserX",
  Homesickness: "Home",
  Depression: "Frown",
  Anxiety: "BrainCircuit",
  Irritability: "Angry",
  "Mood Swings": "CandlestickChart",
  "Emotional Distress": "ShieldAlert",
};

const DynamicIcon = ({ name, ...props }: { name: string } & LucideIcons.LucideProps) => {
    const iconName = iconMap[name] || "Meh";
    const IconComponent = LucideIcons[iconName as IconName] as React.FC<LucideIcons.LucideProps>;

    if (!IconComponent) {
        return <LucideIcons.Meh {...props} />;
    }

    return <IconComponent {...props} />;
};


export default function SessionLog() {
    const { sessionLog } = useRealtimeData();

    return (
        <Card>
            <CardHeader>
                <CardTitle>Session Log</CardTitle>
                <CardDescription>A log of detected emotional events during this session.</CardDescription>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-96">
                    <div className="space-y-4">
                        {sessionLog.length > 0 ? (
                            sessionLog.map((log) => (
                            <div key={log.id} className="flex items-start gap-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                                    <DynamicIcon name={log.emotions[0]?.label || 'analysis'} className="h-5 w-5 text-muted-foreground" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-center">
                                      <p className="font-medium">Analysis Complete</p>
                                      <p className="text-xs text-muted-foreground font-semibold">
                                          {format(new Date(log.timestamp), 'HH:mm:ss')}
                                      </p>
                                    </div>
                                    <ul className="text-sm text-muted-foreground pt-1 space-y-1 font-semibold">
                                      {log.emotions.map(e => (
                                        <li key={e.label} className="flex justify-between text-xs">
                                          <span>{e.label}:</span>
                                          <span className="font-mono">{e.score.toFixed(1)}%</span>
                                        </li>
                                      ))}
                                    </ul>
                                </div>
                            </div>
                            ))
                        ) : (
                            <div className="text-center text-sm text-muted-foreground pt-10 font-semibold">
                                No emotional events logged yet.
                            </div>
                        )}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    );
}

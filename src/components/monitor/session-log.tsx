
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useRealtimeData } from "@/context/realtime-data-provider";
import { ScrollArea } from "@/components/ui/scroll-area";
import * as LucideIcons from "lucide-react";
import { format } from "date-fns";

type IconName = keyof typeof LucideIcons;

const iconMap: { [key: string]: IconName } = {
  Happy: "Smile",
  Peaceful: "Wind",
  Fear: "ShieldAlert",
  Surprise: "Sparkles",
  Sad: "Frown",
  Anger: "Angry",
  Stress: "BrainCircuit",
  Fatigue: "Battery",
  Focus: "Target",
  Calm: "Wind",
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
                <ScrollArea className="h-48">
                    <div className="space-y-4">
                        {sessionLog.length > 0 ? (
                            sessionLog.map((log) => (
                            <div key={log.id} className="flex items-start gap-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                                    <DynamicIcon name={log.emotion} className="h-5 w-5 text-muted-foreground" />
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium">Primary Emotion Detected: <span className="text-primary">{log.emotion}</span></p>
                                    <p className="text-xs text-muted-foreground pt-1">
                                        {format(new Date(log.timestamp), 'HH:mm:ss')}
                                    </p>
                                </div>
                            </div>
                            ))
                        ) : (
                            <div className="text-center text-sm text-muted-foreground pt-10">
                                No emotional events logged yet.
                            </div>
                        )}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    );
}

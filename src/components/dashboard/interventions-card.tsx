
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { interventions as allInterventions } from "@/lib/data";
import Link from "next/link";
import * as LucideIcons from "lucide-react";
import { useRealtimeData } from "@/context/realtime-data-provider";

type IconName = keyof typeof LucideIcons;

const DynamicIcon = ({ name, ...props }: { name: string } & LucideIcons.LucideProps) => {
    const IconComponent = LucideIcons[name as IconName] as React.FC<LucideIcons.LucideProps>;
    if (!IconComponent) return <LucideIcons.Activity {...props} />;
    return <IconComponent {...props} />;
};


export default function InterventionsCard() {
  const { recommendedInterventions, latestMetrics } = useRealtimeData();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Interventions</CardTitle>
        <CardDescription>
          {latestMetrics.primaryEmotion
            ? "AI-recommended exercises based on your current state."
            : "Access guided exercises to improve your well-being."}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {recommendedInterventions.map((item) => (
          <Link key={item.id} href="/interventions" passHref>
            <Button variant="outline" className="h-20 w-full flex-col items-start justify-start p-4 text-left">
                <div className="flex items-center gap-3">
                    <DynamicIcon name={item.icon} className="h-6 w-6 text-primary" />
                    <span className="font-semibold">{item.title}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2 font-semibold">{item.description}</p>
            </Button>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}


"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PauseCircle, PlayCircle, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useRealtimeData } from "@/context/realtime-data-provider";
import SessionLog from "@/components/monitor/session-log";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function MonitorPage() {
  const { analysis, isSimulating, startSimulation, stopSimulation } = useRealtimeData();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const videoPlaceholder = PlaceHolderImages.find(img => img.id === 'video-feed-placeholder');

  const getProgressColor = (label: string) => {
    const lowerCaseLabel = label.toLowerCase();
    const negativeEmotions = ["loneliness", "homesickness", "depression", "anxiety", "irritability", "mood swings", "emotional distress"];
    
    if (negativeEmotions.includes(lowerCaseLabel)) {
        return "[&>div]:bg-destructive";
    }
    
    if (["happy", "peaceful", "calm", "focus"].includes(lowerCaseLabel)) {
        return "[&>div]:bg-green-500";
    }
    
    return "";
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Simulation Feed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted">
              {videoPlaceholder && (
                <Image 
                  src={videoPlaceholder.imageUrl} 
                  alt={videoPlaceholder.description}
                  data-ai-hint={videoPlaceholder.imageHint}
                  fill
                  className="object-cover"
                />
              )}
              <div className="absolute inset-0 bg-black/30" />
              <div className="absolute bottom-4 left-4 flex gap-2">
                {isSimulating && <Badge variant="destructive">SIMULATING</Badge>}
              </div>
            </div>
            <div className="mt-4 flex items-center justify-center gap-4">
              <Button size="lg" variant={isSimulating ? "destructive" : "default"} onClick={isSimulating ? stopSimulation : startSimulation}>
                {isSimulating ? <PauseCircle className="mr-2 h-6 w-6" /> : <PlayCircle className="mr-2 h-6 w-6" />}
                {isSimulating ? "Stop Simulation" : "Start Simulation"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6 lg:col-span-1">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Analysis</CardTitle>
            {isSimulating && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-muted-foreground">
                Emotion Detection
              </h3>
              <div className="space-y-3">
                {isClient && analysis && analysis.emotions && analysis.emotions.length > 0 ? (
                    analysis.emotions.map((emotion) => (
                        <div key={emotion.label}>
                            <div className="mb-1 flex justify-between text-sm">
                                <span>{emotion.label}</span>
                                <span>{emotion.score.toFixed(0)}%</span>
                            </div>
                            <Progress value={emotion.score} className={getProgressColor(emotion.label)} />
                        </div>
                    ))
                ) : (
                    <div className="pt-8 text-center text-sm text-muted-foreground">
                        {isSimulating ? "Waiting for first analysis..." : "Start simulation to see data."}
                    </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-medium text-muted-foreground">
                Model Confidence
              </h3>
              <div className="flex items-center justify-between rounded-lg border bg-card p-3 text-sm">
                <span>Overall Prediction Confidence</span>
                <Badge variant={isClient && analysis && analysis.overallConfidence ? "secondary" : "outline"}>
                    {isClient && analysis && analysis.overallConfidence ? `${analysis.overallConfidence.toFixed(1)}%` : "N/A"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
        <SessionLog />
      </div>
    </div>
  );
}

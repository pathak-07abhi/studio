
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Play, Pause, VideoOff, Video, Mic, MicOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useRealtimeData } from "@/context/realtime-data-provider";
import SessionLog from "@/components/monitor/session-log";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";

export default function MonitorPage() {
  const { analysis, startMonitoring, stopMonitoring, isMonitoring } = useRealtimeData();
  const videoPlaceholder = PlaceHolderImages.find(img => img.id === "video-feed-placeholder");

  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);

  const getProgressColor = (label: string) => {
    const lowerCaseLabel = label.toLowerCase();
    const negativeEmotions = ["loneliness", "homesickness", "depression", "anxiety", "irritability", "mood swings", "emotional distress", "stress"];
    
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
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Monitoring Control</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Button size="lg" variant={isMonitoring ? "destructive" : "default"} onClick={isMonitoring ? stopMonitoring : startMonitoring}>
                {isMonitoring ? <Pause className="mr-2 h-5 w-5" /> : <Play className="mr-2 h-5 w-5" />}
                {isMonitoring ? "Stop Monitoring" : "Start Monitoring"}
              </Button>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Live Feed</CardTitle>
            <div className="flex items-center gap-2">
              <Button variant={isCameraOn ? "secondary" : "outline"} size="icon" onClick={() => setIsCameraOn(!isCameraOn)}>
                {isCameraOn ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
                <span className="sr-only">{isCameraOn ? "Turn off camera" : "Turn on camera"}</span>
              </Button>
               <Button variant={isMicOn ? "secondary" : "outline"} size="icon" onClick={() => setIsMicOn(!isMicOn)}>
                {isMicOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
                <span className="sr-only">{isMicOn ? "Turn off microphone" : "Turn on microphone"}</span>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted">
                {videoPlaceholder && (
                  <Image 
                    src={videoPlaceholder.imageUrl} 
                    alt="Video feed placeholder"
                    fill
                    className={cn("object-cover transition-opacity", isCameraOn ? "opacity-30" : "opacity-10")}
                    data-ai-hint={videoPlaceholder.imageHint}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                {isMonitoring && (
                  <div className="absolute top-4 left-4 flex items-center gap-2 text-white">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                    </span>
                    <span className="text-sm font-semibold">REC</span>
                  </div>
                )}
                
                {!isMonitoring && (
                  <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center text-white p-4 rounded-lg bg-black/50">
                          <VideoOff className="mx-auto h-12 w-12" />
                          <p className="mt-2 font-bold">Monitoring Paused</p>
                          <p className="text-sm">Press "Start Monitoring" to begin analysis</p>
                      </div>
                  </div>
                )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6 lg:col-span-1">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Real-time Analysis</CardTitle>
            {isMonitoring && <Loader2 className="h-5 w-5 text-muted-foreground animate-spin" />}
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-muted-foreground">
                Emotion Detection
              </h3>
              <div className="space-y-3">
                {analysis && analysis.emotions && analysis.emotions.length > 0 ? (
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
                        {isMonitoring ? "Waiting for first analysis..." : "Start monitoring to see data."}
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
                <Badge variant={analysis && analysis.overallConfidence ? "secondary" : "outline"}>
                    {analysis && analysis.overallConfidence ? `${analysis.overallConfidence.toFixed(1)}%` : "N/A"}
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

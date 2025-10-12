
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Play, Pause, VideoOff, Video, Mic, MicOff, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useRealtimeData } from "@/context/realtime-data-provider";
import SessionLog from "@/components/monitor/session-log";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import WaveSurfer from "wavesurfer.js";
import RecordPlugin from "wavesurfer.js/dist/plugins/record.esm.js";
import { detectEmotion } from "@/ai/flows/detect-emotion";

const ANALYSIS_INTERVAL = 30000; // 30 seconds
const RECORDING_DURATION = 3000; // 3 seconds

export default function MonitorPage() {
  const { analysis, setAnalysis, isMonitoring, setIsMonitoring } = useRealtimeData();
  const videoPlaceholder = PlaceHolderImages.find(img => img.id === "video-feed-placeholder");

  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [hasPermissions, setHasPermissions] = useState(true);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const analysisIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const waveformContainerRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);
  const { toast } = useToast();

  const stopMediaStreams = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (wavesurferRef.current) {
      wavesurferRef.current.destroy();
      wavesurferRef.current = null;
    }
  }, []);

  const getMediaPermissions = useCallback(async () => {
    if (!isCameraOn && !isMicOn) {
      stopMediaStreams();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: isCameraOn,
        audio: isMicOn,
      });

      setHasPermissions(true);
      setPermissionError(null);
      mediaStreamRef.current = stream;

      if (isCameraOn && videoRef.current) {
        videoRef.current.srcObject = stream;
      } else if (videoRef.current) {
        videoRef.current.srcObject = null;
      }

      if (isMicOn && waveformContainerRef.current) {
        if (wavesurferRef.current) {
          wavesurferRef.current.destroy();
        }
        wavesurferRef.current = WaveSurfer.create({
          container: waveformContainerRef.current,
          waveColor: 'hsl(var(--primary))',
          progressColor: 'hsl(var(--primary))',
          barWidth: 2,
          barGap: 1,
          barRadius: 2,
          height: 24,
          cursorWidth: 0,
          interact: false,
        });
        const record = wavesurferRef.current.registerPlugin(RecordPlugin.create({ scrollingWaveform: true, audioBitsPerSecond: 128000 }));
        record.startRecording({ stream });
      } else if (wavesurferRef.current) {
        wavesurferRef.current.destroy();
        wavesurferRef.current = null;
      }
    } catch (error: any) {
      console.error('Error accessing media devices:', error);
      stopMediaStreams();
      setHasPermissions(false);
      let message = 'Please enable camera and microphone permissions in your browser settings.';
      if (error.name === 'NotAllowedError') {
        message = 'Camera and/or microphone access was denied. Please enable permissions in your browser settings.';
      } else if (error.name === 'NotFoundError') {
        message = 'No camera or microphone was found. Please connect a device.';
      }
      setPermissionError(message);
    }
  }, [isCameraOn, isMicOn, stopMediaStreams]);

  useEffect(() => {
    getMediaPermissions();

    return () => {
      stopMediaStreams();
    };
  }, [getMediaPermissions, stopMediaStreams]);


  const blobToDataUrl = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const performAnalysis = useCallback(async () => {
    if (!mediaStreamRef.current) {
      toast({
        variant: "destructive",
        title: "Media stream not available",
        description: "Cannot perform analysis without camera or mic.",
      });
      return;
    }
    
    if (mediaRecorderRef.current?.state === 'recording') {
        return; // Analysis already in progress
    }

    toast({ title: "Starting analysis...", description: `Recording for ${RECORDING_DURATION/1000} seconds.`});

    const availableTracks = mediaStreamRef.current.getTracks();
    const mimeType = availableTracks.some(t => t.kind === 'video') ? 'video/webm' : 'audio/webm';
    
    mediaRecorderRef.current = new MediaRecorder(mediaStreamRef.current, { mimeType });
    recordedChunksRef.current = [];

    mediaRecorderRef.current.ondataavailable = (event) => {
      if (event.data.size > 0) {
        recordedChunksRef.current.push(event.data);
      }
    };

    mediaRecorderRef.current.onstop = async () => {
      if (recordedChunksRef.current.length === 0) {
        console.log("No data recorded.");
        return;
      }
      const blob = new Blob(recordedChunksRef.current, { type: mimeType });
      const dataUri = await blobToDataUrl(blob);

      const payload: { videoDataUri?: string; audioDataUri?: string } = {};
      if (mimeType.startsWith('video')) {
        payload.videoDataUri = dataUri;
      } else {
        payload.audioDataUri = dataUri;
      }

      try {
        const result = await detectEmotion(payload);
        if (!result.isFaceDetected) {
            toast({
              title: "Analysis Skipped",
              description: "No human face was detected in the video feed.",
            });
            // Optionally clear previous analysis
            setAnalysis(null);
            return;
        }
        setAnalysis(result);
        toast({
          title: "Analysis Complete",
          description: `Primary emotion: ${result.emotions[0]?.label || 'N/A'}`
        });
      } catch (error) {
        console.error("Emotion detection failed:", error);
        toast({
          variant: "destructive",
          title: "Analysis Failed",
          description: "Could not get a response from the AI. Check console for details.",
        });
        // Stop monitoring on repeated errors to prevent spamming.
        if (isMonitoring) {
             const errorString = (error as Error).toString();
             if (errorString.includes("429")) {
                setIsMonitoring(false);
                toast({
                    variant: "destructive",
                    title: "Rate Limit Exceeded",
                    description: "Stopping monitoring to prevent further errors. Please wait a moment before restarting.",
                });
             }
        }
      } finally {
        recordedChunksRef.current = [];
      }
    };

    mediaRecorderRef.current.start();
    setTimeout(() => {
      mediaRecorderRef.current?.stop();
    }, RECORDING_DURATION);

  }, [setAnalysis, toast, isMonitoring, setIsMonitoring]);

  const startMonitoring = () => {
    if (!isCameraOn && !isMicOn) {
        toast({ variant: 'destructive', title: 'Cannot Start Monitoring', description: 'Please enable either the camera or microphone.'});
        return;
    }
    setIsMonitoring(true);
    toast({ title: 'Monitoring Started', description: 'Real-time analysis is now active.'});
    performAnalysis(); // Perform initial analysis immediately
    analysisIntervalRef.current = setInterval(performAnalysis, ANALYSIS_INTERVAL);
  };

  const stopMonitoring = () => {
    setIsMonitoring(false);
    if (analysisIntervalRef.current) {
      clearInterval(analysisIntervalRef.current);
      analysisIntervalRef.current = null;
    }
    if (mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.stop();
    }
    setAnalysis(null);
    toast({ title: 'Monitoring Stopped' });
  };
  
  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (analysisIntervalRef.current) {
        clearInterval(analysisIntervalRef.current);
      }
    };
  }, []);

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
                <video ref={videoRef} className={cn("w-full h-full object-cover transition-opacity", isCameraOn && hasPermissions ? "opacity-100" : "opacity-0")} autoPlay muted />
                
                <div className={cn("absolute inset-0 flex items-center justify-center transition-opacity", isCameraOn && hasPermissions ? "opacity-0" : "opacity-100")}>
                    {videoPlaceholder && (
                        <Image 
                            src={videoPlaceholder.imageUrl} 
                            alt="Video feed placeholder"
                            fill
                            className="object-cover opacity-10"
                            data-ai-hint={videoPlaceholder.imageHint}
                        />
                    )}
                     <div className="text-center text-white p-4 rounded-lg bg-black/50 z-10">
                        <VideoOff className="mx-auto h-12 w-12" />
                        <p className="mt-2 font-bold">{!hasPermissions ? "Media Permissions Denied" : "Camera Off"}</p>
                        <p className="text-sm">{!hasPermissions ? "Please enable camera access." : "Turn on camera to see live feed."}</p>
                    </div>
                </div>

                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent pointer-events-none" />
                {isMonitoring && (
                  <div className="absolute top-4 left-4 flex items-center gap-2 text-white z-20">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                    </span>
                    <span className="text-sm font-semibold">REC</span>
                    {isMicOn && hasPermissions && <div ref={waveformContainerRef} className="w-20 h-6"/>}
                  </div>
                )}
            </div>
             {!hasPermissions && permissionError && (
                <Alert variant="destructive" className="mt-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Media Access Required</AlertTitle>
                    <AlertDescription>{permissionError}</AlertDescription>
                </Alert>
            )}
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

    
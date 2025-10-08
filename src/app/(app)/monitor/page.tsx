
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, Video, VideoOff, Loader2, Play, Pause } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useRealtimeData } from "@/context/realtime-data-provider";
import SessionLog from "@/components/monitor/session-log";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { detectEmotion } from "@/ai/flows/detect-emotion";
import { useToast } from "@/hooks/use-toast";


const ANALYSIS_INTERVAL = 60000; // 60 seconds
const RECORDING_DURATION = 2000; // 2 seconds

export default function MonitorPage() {
  const { analysis, setAnalysis } = useRealtimeData();
  const { toast } = useToast();

  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isMicOn, setIsMicOn] = useState(false);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  const stopMediaStream = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
      if (videoRef.current) {
          videoRef.current.srcObject = null;
      }
    }
  }, []);

  const getCameraPermission = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      mediaStreamRef.current = stream;
      setHasCameraPermission(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      // Mute audio and disable video by default, user has to enable them
      stream.getAudioTracks().forEach(track => track.enabled = false);
      stream.getVideoTracks().forEach(track => track.enabled = false);
      setIsCameraOn(false);
      setIsMicOn(false);
    } catch (error) {
      console.error('Error accessing camera/mic:', error);
      setHasCameraPermission(false);
      toast({
        variant: 'destructive',
        title: 'Media Access Denied',
        description: 'Please enable camera and microphone permissions in your browser settings to use this feature.',
      });
    }
  }, [toast]);
  
  useEffect(() => {
    getCameraPermission();
    return () => {
        stopMediaStream();
    };
  }, [getCameraPermission, stopMediaStream]);
  
  const performAnalysis = useCallback(() => {
    if (!mediaStreamRef.current || (!isCameraOn && !isMicOn)) {
      setAnalysis(null);
      return;
    }
    if (isLoading) return;

    setIsLoading(true);

    try {
        const mimeType = isCameraOn ? 'video/webm' : 'audio/webm';
        const recorder = new MediaRecorder(mediaStreamRef.current, { mimeType });
        mediaRecorderRef.current = recorder;
        recordedChunksRef.current = [];

        recorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                recordedChunksRef.current.push(event.data);
            }
        };

        recorder.onstop = async () => {
            if (recordedChunksRef.current.length === 0) {
                setIsLoading(false);
                return;
            }
            const blob = new Blob(recordedChunksRef.current, { type: mimeType });
            const reader = new FileReader();
            reader.readAsDataURL(blob);
            reader.onloadend = async () => {
                const base64data = reader.result as string;
                try {
                    const result = await detectEmotion(
                        isCameraOn
                            ? { videoDataUri: base64data }
                            : { audioDataUri: base64data }
                    );
                    setAnalysis(result);
                } catch (e) {
                    console.error("Analysis failed:", e);
                    toast({
                      variant: "destructive",
                      title: "Analysis Failed",
                      description: "Could not get a response from the AI. Please try again."
                    });
                    setAnalysis(null);
                } finally {
                    setIsLoading(false);
                }
            };
        };

        recorder.start();
        setTimeout(() => {
            if (recorder.state === 'recording') {
                recorder.stop();
            }
        }, RECORDING_DURATION);

    } catch (e) {
      console.error("Error setting up recorder:", e);
      setIsLoading(false);
    }
  }, [isCameraOn, isMicOn, setAnalysis, isLoading, toast]);


  useEffect(() => {
    let analysisInterval: NodeJS.Timeout | null = null;
    if (isMonitoring) {
        performAnalysis(); // Perform initial analysis
        analysisInterval = setInterval(performAnalysis, ANALYSIS_INTERVAL);
    }
    
    return () => {
        if (analysisInterval) {
            clearInterval(analysisInterval);
        }
    }
  }, [isMonitoring, performAnalysis]);


  const startMonitoring = () => {
    setIsMonitoring(true);
  };

  const stopMonitoring = () => {
    setIsMonitoring(false);
    setIsLoading(false);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
    }
    setAnalysis(null);
  };

  const toggleVideo = () => {
    if (!mediaStreamRef.current) return;
    const tracks = mediaStreamRef.current.getVideoTracks();
    if (tracks.length > 0) {
        const nextState = !isCameraOn;
        tracks.forEach(track => track.enabled = nextState);
        setIsCameraOn(nextState);
        if (nextState && !isMicOn) {
            // When turning video on, if mic is off, ensure audio track is disabled
            mediaStreamRef.current?.getAudioTracks().forEach(track => track.enabled = false);
        }
        if (!nextState && !isMicOn && isMonitoring) {
            stopMonitoring();
        }
    }
  };

  const toggleAudio = () => {
    if (!mediaStreamRef.current) return;
    const tracks = mediaStreamRef.current.getAudioTracks();
    if (tracks.length > 0) {
        const nextState = !isMicOn;
        tracks.forEach(track => track.enabled = nextState);
        setIsMicOn(nextState);
        if (!nextState && !isCameraOn && isMonitoring) {
            stopMonitoring();
        }
    }
  };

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
  
  const isMediaEnabled = isCameraOn || isMicOn;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Live Feed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted">
                <video ref={videoRef} className="h-full w-full object-cover" autoPlay playsInline muted />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                {hasCameraPermission === false && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Alert variant="destructive" className="w-auto">
                            <AlertTitle>Camera Access Required</AlertTitle>
                            <AlertDescription>
                                Please allow camera access to use this feature.
                            </AlertDescription>
                        </Alert>
                    </div>
                )}
                {isMonitoring && <div className="absolute top-4 left-4"><Badge variant="destructive">MONITORING</Badge></div>}
                 {!isCameraOn && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center text-white p-4 rounded-lg bg-black/50">
                            <VideoOff className="mx-auto h-12 w-12" />
                            <p className="mt-2">Camera is off</p>
                        </div>
                    </div>
                )}
            </div>
            <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Button size="lg" variant={isMonitoring ? "destructive" : "default"} onClick={isMonitoring ? stopMonitoring : startMonitoring} disabled={!isMediaEnabled}>
                {isMonitoring ? <Pause className="mr-2 h-5 w-5" /> : <Play className="mr-2 h-5 w-5" />}
                {isMonitoring ? "Stop Monitoring" : "Start Monitoring"}
              </Button>
              <div className="flex gap-2">
                <Button variant="outline" size="icon" onClick={toggleVideo} disabled={hasCameraPermission === false}>
                    {isCameraOn ? <Video /> : <VideoOff />}
                </Button>
                <Button variant="outline" size="icon" onClick={toggleAudio} disabled={hasCameraPermission === false}>
                    {isMicOn ? <Mic /> : <MicOff />}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6 lg:col-span-1">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Real-Time Analysis</CardTitle>
            {(isLoading || isMonitoring) && <Loader2 className={`h-5 w-5 text-muted-foreground ${isLoading && 'animate-spin'}`} />}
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
                        {isMonitoring ? "Waiting for first analysis..." : "Start monitoring to see data. Enable camera or mic."}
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

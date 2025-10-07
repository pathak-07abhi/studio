"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PauseCircle, PlayCircle, Mic, Video, VideoOff, MicOff, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function MonitorPage() {
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [lastRecordingUrl, setLastRecordingUrl] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHasCameraPermission(false);
        toast({
          variant: "destructive",
          title: "Media Devices Not Supported",
          description: "Your browser does not support camera access.",
        });
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        // Setup MediaRecorder
        mediaRecorderRef.current = new MediaRecorder(stream);
        mediaRecorderRef.current.ondataavailable = (event) => {
          if (event.data.size > 0) {
            recordedChunksRef.current.push(event.data);
          }
        };
        mediaRecorderRef.current.onstop = () => {
          const blob = new Blob(recordedChunksRef.current, { type: "video/webm" });
          const url = URL.createObjectURL(blob);
          setLastRecordingUrl(url);
          recordedChunksRef.current = [];
          toast({
            title: "Recording Stopped",
            description: "Your video has been recorded and is ready for download.",
          });
        };

      } catch (error) {
        console.error("Error accessing camera:", error);
        setHasCameraPermission(false);
        toast({
          variant: "destructive",
          title: "Camera Access Denied",
          description: "Please enable camera permissions in your browser settings to use this feature.",
        });
      }
    };

    getCameraPermission();

    // Clean up the stream when the component unmounts
    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    };
  }, [toast]);

  const toggleRecording = () => {
    if (mediaRecorderRef.current) {
      if (isRecording) {
        mediaRecorderRef.current.stop();
      } else {
        recordedChunksRef.current = [];
        setLastRecordingUrl(null);
        mediaRecorderRef.current.start();
      }
      setIsRecording(!isRecording);
    }
  };

  const toggleVideo = () => {
      if(videoRef.current?.srcObject){
          const stream = videoRef.current.srcObject as MediaStream;
          stream.getVideoTracks().forEach(track => track.enabled = !isVideoOn);
          setIsVideoOn(!isVideoOn);
      }
  }

  const toggleAudio = () => {
    if(videoRef.current?.srcObject){
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getAudioTracks().forEach(track => track.enabled = !isAudioOn);
        setIsAudioOn(!isAudioOn);
    }
  }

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
                {hasCameraPermission === false && (
                     <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                        <Alert variant="destructive" className="w-4/5">
                            <VideoOff className="h-4 w-4" />
                            <AlertTitle>Camera Access Required</AlertTitle>
                            <AlertDescription>
                                Please grant camera permissions to view the live feed.
                            </AlertDescription>
                        </Alert>
                    </div>
                )}
              <div className="absolute bottom-4 left-4 flex gap-2">
                {isRecording && <Badge variant="destructive">RECORDING</Badge>}
                <Badge variant="secondary">02:17</Badge>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="outline" onClick={toggleVideo}>
                    {isVideoOn ? <Video className="mr-2 h-4 w-4" /> : <VideoOff className="mr-2 h-4 w-4" />}
                    {isVideoOn ? "Video On" : "Video Off"}
                </Button>
                <Button variant="outline" onClick={toggleAudio}>
                    {isAudioOn ? <Mic className="mr-2 h-4 w-4" /> : <MicOff className="mr-2 h-4 w-4" />}
                    {isAudioOn ? "Audio On" : "Audio Off"}
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Button size="icon" variant={isRecording ? "destructive" : "default"} onClick={toggleRecording}>
                    {isRecording ? <PauseCircle className="h-6 w-6" /> : <PlayCircle className="h-6 w-6" />}
                </Button>
                {lastRecordingUrl && (
                  <Button asChild variant="outline">
                    <a href={lastRecordingUrl} download={`recording-${new Date().toISOString()}.webm`}>
                      <Download className="mr-2 h-4 w-4" />
                      Download
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle>Real-time Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">
                Audio Waveform
              </h3>
              <div className="flex h-20 w-full items-center justify-center rounded-md bg-muted text-xs text-muted-foreground">
                [Waveform Visualization]
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-medium text-muted-foreground">
                Emotion Detection
              </h3>
              <div className="space-y-3">
                <div>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>Calm</span>
                    <span>75%</span>
                  </div>
                  <Progress value={75} />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>Focus</span>
                    <span>88%</span>
                  </div>
                  <Progress value={88} />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>Anxiety</span>
                    <span>12%</span>
                  </div>
                  <Progress value={12} className="[&>div]:bg-destructive" />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>Joy</span>
                    <span>5%</span>
                  </div>
                  <Progress value={5} />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-medium text-muted-foreground">
                Model Confidence
              </h3>
              <div className="flex items-center justify-between rounded-lg border bg-card p-3 text-sm">
                <span>Overall Prediction Confidence</span>
                <Badge variant="secondary">92.5%</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

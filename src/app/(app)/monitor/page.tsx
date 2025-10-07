"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PauseCircle, PlayCircle, Mic, Video, VideoOff, MicOff, Download, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { detectEmotion, DetectEmotionOutput } from "@/ai/flows/detect-emotion";

export default function MonitorPage() {
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [lastRecordingUrl, setLastRecordingUrl] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<DetectEmotionOutput | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const analysisIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const audioSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

  const { toast } = useToast();

  const setupAudioVisualization = (stream: MediaStream) => {
    if (!isAudioOn || !stream.getAudioTracks().some(t => t.enabled)) return;
    
    if (!audioContextRef.current) {
      audioContextRef.current = new window.AudioContext();
    }
    if (!analyserRef.current) {
      analyserRef.current = audioContextRef.current.createAnalyser();
    }
    
    if (audioSourceRef.current) {
      audioSourceRef.current.disconnect();
    }
    
    audioSourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
    audioSourceRef.current.connect(analyserRef.current);

    analyserRef.current.fftSize = 2048;
    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    const canvas = canvasRef.current;
    if (!canvas) return;

    const canvasCtx = canvas.getContext("2d");
    if (!canvasCtx) return;

    const draw = () => {
      if (!analyserRef.current) return;
      animationFrameRef.current = requestAnimationFrame(draw);

      analyserRef.current.getByteTimeDomainData(dataArray);

      canvasCtx.fillStyle = "hsl(var(--muted))";
      canvasCtx.fillRect(0, 0, canvas.width, canvas.height);
      canvasCtx.lineWidth = 2;
      canvasCtx.strokeStyle = "hsl(var(--primary))";
      canvasCtx.beginPath();

      const sliceWidth = (canvas.width * 1.0) / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * canvas.height) / 2;

        if (i === 0) {
          canvasCtx.moveTo(x, y);
        } else {
          canvasCtx.lineTo(x, y);
        }

        x += sliceWidth;
      }

      canvasCtx.lineTo(canvas.width, canvas.height / 2);
      canvasCtx.stroke();
    };

    draw();
  };

  const stopAudioVisualization = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
     if (audioSourceRef.current) {
      audioSourceRef.current.disconnect();
      audioSourceRef.current = null;
    }
    const canvas = canvasRef.current;
    const canvasCtx = canvas?.getContext("2d");
    if (canvas && canvasCtx) {
      canvasCtx.fillStyle = "hsl(var(--muted))";
      canvasCtx.fillRect(0, 0, canvas.width, canvas.height);
    }
  };


  const getCameraStream = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setHasCameraPermission(false);
      toast({
        variant: "destructive",
        title: "Media Devices Not Supported",
        description: "Your browser does not support camera access.",
      });
      return null;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setHasCameraPermission(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      return stream;
    } catch (error) {
      console.error("Error accessing camera:", error);
      setHasCameraPermission(false);
      toast({
        variant: "destructive",
        title: "Camera Access Denied",
        description: "Please enable camera permissions in your browser settings to use this feature.",
      });
      return null;
    }
  };

  const setupMediaRecorder = (stream: MediaStream) => {
    mediaRecorderRef.current = new MediaRecorder(stream);
    
    mediaRecorderRef.current.ondataavailable = (event) => {
      if (event.data.size > 0) {
        recordedChunksRef.current.push(event.data);
      }
    };
    mediaRecorderRef.current.onstop = () => {
      const mimeType = mediaRecorderRef.current?.mimeType || 'video/webm';
      const blob = new Blob(recordedChunksRef.current, { type: mimeType });
      const url = URL.createObjectURL(blob);
      setLastRecordingUrl(url);
      recordedChunksRef.current = [];
      toast({
        title: "Recording Stopped",
        description: "Your video has been recorded and is ready for download.",
      });
    };
  };
  
  const blobToDataUrl = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
  }

  const performAnalysis = async () => {
    if (!videoRef.current?.srcObject || !isRecording || isAnalyzing) {
        return;
    }

    const stream = videoRef.current.srcObject as MediaStream;
    if (!stream.active) return;
    
    setIsAnalyzing(true);
    
    const tempRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
    const chunks: Blob[] = [];
    tempRecorder.ondataavailable = e => chunks.push(e.data);
    tempRecorder.onstop = async () => {
        const videoBlob = new Blob(chunks, { type: 'video/webm' });
        try {
            const videoDataUri = await blobToDataUrl(videoBlob);
            const result = await detectEmotion({ videoDataUri: videoDataUri });
            setAnalysis(result);
        } catch (error) {
            console.error("Analysis failed:", error);
            toast({
                variant: "destructive",
                title: "Analysis Failed",
                description: "Could not analyze the video stream.",
            });
        } finally {
            setIsAnalyzing(false);
        }
    };
    
    tempRecorder.start();
    setTimeout(() => {
      if (tempRecorder.state === 'recording') {
        tempRecorder.stop()
      }
    }, 2000); // Analyze a 2-second clip
  };

  useEffect(() => {
    const initialize = async () => {
      const stream = await getCameraStream();
      if (stream) {
        setupMediaRecorder(stream);
        if (isAudioOn) {
            setupAudioVisualization(stream);
        }
      }
    };
    initialize();
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
      if (analysisIntervalRef.current) {
        clearInterval(analysisIntervalRef.current);
      }
      stopAudioVisualization();
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        audioContextRef.current.close();
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleRecording = () => {
    if (mediaRecorderRef.current) {
        if (isRecording) {
            mediaRecorderRef.current.stop();
            if (analysisIntervalRef.current) {
                clearInterval(analysisIntervalRef.current);
                analysisIntervalRef.current = null;
            }
        } else {
            recordedChunksRef.current = [];
            setLastRecordingUrl(null);
            setAnalysis(null);
            mediaRecorderRef.current.start(1000);
            performAnalysis(); // initial analysis
            analysisIntervalRef.current = setInterval(performAnalysis, 5000); // every 5 seconds
        }
        setIsRecording(!isRecording);
    }
  };

  const toggleVideo = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getVideoTracks().forEach(track => track.enabled = !isVideoOn);
      setIsVideoOn(!isVideoOn);
    }
  }

  const toggleAudio = () => {
    const newAudioState = !isAudioOn;
    setIsAudioOn(newAudioState);
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getAudioTracks().forEach(track => {
        track.enabled = newAudioState;
      });
      if(newAudioState){
        setupAudioVisualization(stream);
      } else {
        stopAudioVisualization();
      }
    }
  }
  
  const getProgressColor = (label: string) => {
    const lowerCaseLabel = label.toLowerCase();
    if (lowerCaseLabel === 'anxiety' || lowerCaseLabel === 'stress' || lowerCaseLabel === 'fatigue' || lowerCaseLabel === 'sad') {
        return "[&>div]:bg-destructive";
    }
    return "";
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
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="outline" onClick={toggleVideo} disabled={hasCameraPermission === null}>
                  {isVideoOn ? <Video className="mr-2 h-4 w-4" /> : <VideoOff className="mr-2 h-4 w-4" />}
                  {isVideoOn ? "Video On" : "Video Off"}
                </Button>
                <Button variant="outline" onClick={toggleAudio} disabled={hasCameraPermission === null}>
                  {isAudioOn ? <Mic className="mr-2 h-4 w-4" /> : <MicOff className="mr-2 h-4 w-4" />}
                  {isAudioOn ? "Audio On" : "Audio Off"}
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Button size="icon" variant={isRecording ? "destructive" : "default"} onClick={toggleRecording} disabled={hasCameraPermission !== true}>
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
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Real-time Analysis</CardTitle>
            {isAnalyzing && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">
                Audio Waveform
              </h3>
               <canvas ref={canvasRef} className="h-20 w-full rounded-md bg-muted" />
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-medium text-muted-foreground">
                Emotion Detection
              </h3>
              <div className="space-y-3">
                {analysis && analysis.emotions.length > 0 ? (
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
                    <div className="text-center text-sm text-muted-foreground">
                        {isRecording ? "Waiting for first analysis..." : "Start recording to see analysis."}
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
                <Badge variant={analysis ? "secondary" : "outline"}>
                    {analysis ? `${analysis.overallConfidence.toFixed(1)}%` : "N/A"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

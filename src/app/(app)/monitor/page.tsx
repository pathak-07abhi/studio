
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
import WaveSurfer from 'wavesurfer.js';
import RecordPlugin from 'wavesurfer.js/dist/plugins/record.esm.js'
import { useRealtimeData } from "@/context/realtime-data-provider";

export default function MonitorPage() {
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [lastRecordingUrl, setLastRecordingUrl] = useState<string | null>(null);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isMonitoring, setIsMonitoring] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const analysisIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const waveformContainerRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  const { toast } = useToast();
  const { setAnalysis, analysis } = useRealtimeData();

  const setupWaveform = (stream: MediaStream) => {
    if (waveformContainerRef.current) {
        if(wavesurferRef.current){
            wavesurferRef.current.destroy();
        }
        
        wavesurferRef.current = WaveSurfer.create({
            container: waveformContainerRef.current,
            waveColor: 'hsl(var(--primary))',
            progressColor: 'hsl(var(--primary))',
            barWidth: 2,
            barGap: 1,
            barRadius: 2,
            height: 80,
            cursorWidth: 0,
            interact: false,
        });

        const record = wavesurferRef.current.registerPlugin(RecordPlugin.create({ scrollingWaveform: true }));
        record.startRecording({ stream });
    }
  };

  const destroyWaveform = () => {
    if (wavesurferRef.current) {
        const recordPlugin = wavesurferRef.current.getActivePlugins().find(p => p instanceof RecordPlugin) as RecordPlugin | undefined;
        if (recordPlugin && recordPlugin.isRecording()) {
          try {
            recordPlugin.stopRecording();
          } catch (e) {
            console.warn("Could not stop recording, it might be already stopped.", e);
          }
        }
        
        try {
          wavesurferRef.current.destroy();
        } catch (e) {
            console.warn("Could not destroy wavesurfer, it might be already destroyed.", e);
        }
        wavesurferRef.current = null;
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
      mediaStreamRef.current = stream;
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
  
  const blobToDataUrl = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
  }

  const performAnalysis = async () => {
    if (!mediaStreamRef.current || !isMonitoring || isAnalyzing) {
        return;
    }

    const stream = mediaStreamRef.current;
    if (!stream.active) return;
    
    setIsAnalyzing(true);
    
    // Capture both audio and video if available
    const tracksToRecord: MediaStreamTrack[] = [];
    if (isAudioOn) tracksToRecord.push(...stream.getAudioTracks());
    if (isVideoOn) tracksToRecord.push(...stream.getVideoTracks());

    if (tracksToRecord.length === 0) {
      setIsAnalyzing(false);
      return;
    }

    const tempStream = new MediaStream(tracksToRecord);
    const tempRecorder = new MediaRecorder(tempStream, { mimeType: isVideoOn ? 'video/webm' : 'audio/webm' });
    const chunks: Blob[] = [];
    
    tempRecorder.ondataavailable = e => chunks.push(e.data);
    
    tempRecorder.onstop = async () => {
        const blob = new Blob(chunks, { type: tempRecorder.mimeType });
        try {
            const dataUri = await blobToDataUrl(blob);
            let payload: { videoDataUri?: string; audioDataUri?: string } = {};

            if(isVideoOn && isAudioOn) {
              const videoBlob = new Blob([blob], {type: 'video/webm'});
              const audioBlob = new Blob([blob], {type: 'audio/webm'});
              payload.videoDataUri = await blobToDataUrl(videoBlob);
              payload.audioDataUri = await blobToDataUrl(audioBlob);
            } else if (isVideoOn) {
              payload.videoDataUri = dataUri;
            } else if (isAudioOn) {
              payload.audioDataUri = dataUri;
            }

            if(Object.keys(payload).length > 0) {
              const result = await detectEmotion(payload);
              setAnalysis(result);
            } else {
              setAnalysis(null);
            }
        } catch (error) {
            console.error("Analysis failed:", error);
            if(isMonitoring){
              toast({
                  variant: "destructive",
                  title: "Analysis Failed",
                  description: "Could not analyze the media stream.",
              });
            }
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
    let isMounted = true;
    const initialize = async () => {
      const stream = await getCameraStream();
      if (isMounted && stream) {
        setIsMonitoring(true);
        if (isAudioOn) {
            setupWaveform(new MediaStream(stream.getAudioTracks()));
        }
        if (!isVideoOn) {
             stream.getVideoTracks().forEach(track => track.enabled = false);
        }
        if(!isAudioOn) {
            stream.getAudioTracks().forEach(track => track.enabled = false);
        }
      }
    };
    initialize();
    
    return () => {
      isMounted = false;
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
      }
      if (analysisIntervalRef.current) {
        clearInterval(analysisIntervalRef.current);
      }
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
      destroyWaveform();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isMonitoring && (isVideoOn || isAudioOn)) {
      performAnalysis(); // Initial analysis
      analysisIntervalRef.current = setInterval(performAnalysis, 5000); // Every 5 seconds
    } else {
      if (analysisIntervalRef.current) {
        clearInterval(analysisIntervalRef.current);
        analysisIntervalRef.current = null;
      }
      setAnalysis(null); // Clear analysis when monitoring stops or media is off
    }
  
    return () => {
      if (analysisIntervalRef.current) {
        clearInterval(analysisIntervalRef.current);
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMonitoring, isVideoOn, isAudioOn]);
  
  useEffect(() => {
    if (isRecording) {
      timerIntervalRef.current = setInterval(() => {
        setRecordingTime(prevTime => prevTime + 1);
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
      setRecordingTime(0);
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [isRecording]);

  const toggleRecording = () => {
    if(isRecording){
        if(mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
        }
        setIsRecording(false);
    } else {
        setLastRecordingUrl(null);
        
        if (mediaStreamRef.current) {
            recordedChunksRef.current = [];
            const streamToRecord = new MediaStream();
            if(isVideoOn) mediaStreamRef.current.getVideoTracks().forEach(t => streamToRecord.addTrack(t));
            if(isAudioOn) mediaStreamRef.current.getAudioTracks().forEach(t => streamToRecord.addTrack(t));
            
            if (streamToRecord.getTracks().length === 0) {
              toast({
                variant: 'destructive',
                title: 'Nothing to record',
                description: 'Please enable video or audio to start recording.'
              });
              return;
            }

            mediaRecorderRef.current = new MediaRecorder(streamToRecord, {
                mimeType: isVideoOn ? 'video/webm' : 'audio/webm'
            });

            mediaRecorderRef.current.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    recordedChunksRef.current.push(event.data);
                }
            };

            mediaRecorderRef.current.onstop = () => {
                const blob = new Blob(recordedChunksRef.current, {
                    type: isVideoOn ? 'video/webm' : 'audio/webm'
                });
                const url = URL.createObjectURL(blob);
                setLastRecordingUrl(url);
                toast({
                    title: "Recording Stopped",
                    description: "Your recording is ready for download.",
                });
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
        }
    }
  };

  const toggleVideo = () => {
    if (mediaStreamRef.current) {
      const videoTracks = mediaStreamRef.current.getVideoTracks();
      if (videoTracks.length > 0) {
        videoTracks[0].enabled = !isVideoOn;
        setIsVideoOn(!isVideoOn);
      }
    }
  }

  const toggleAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newAudioState = !isAudioOn;
    if (mediaStreamRef.current) {
        const audioTracks = mediaStreamRef.current.getAudioTracks();
        if (audioTracks.length > 0) {
            audioTracks[0].enabled = newAudioState;
            setIsAudioOn(newAudioState);
            if(newAudioState){
                setupWaveform(new MediaStream(audioTracks));
            } else {
                if (wavesurferRef.current) {
                    destroyWaveform();
                }
            }
        }
    }
  }
  
  const getProgressColor = (label: string) => {
    const lowerCaseLabel = label.toLowerCase();
    if (["anxiety", "stress", "fatigue", "sad", "anger", "fear"].includes(lowerCaseLabel)) {
        return "[&>div]:bg-destructive";
    }
    if (["happy", "peaceful", "calm", "focus"].includes(lowerCaseLabel)) {
        return "[&>div]:bg-green-500";
    }
    return "";
  }

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
  };
  
  const getDownloadFilename = () => {
    const timestamp = new Date().toISOString();
    const extension = isVideoOn ? 'webm' : 'webm'; // MediaRecorder produces webm for both
    return `recording-${timestamp}.${extension}`;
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
              {!isVideoOn && hasCameraPermission && (
                 <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                   <div className="rounded-full bg-background/20 p-4">
                     <VideoOff className="h-12 w-12 text-white" />
                   </div>
                 </div>
              )}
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
                {isRecording && (
                  <>
                    <Badge variant="destructive">RECORDING</Badge>
                    <Badge variant="secondary" className="font-mono">{formatTime(recordingTime)}</Badge>
                  </>
                )}
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 sm:gap-4">
                <Button variant="outline" onClick={toggleVideo} disabled={hasCameraPermission === null || isRecording}>
                  {isVideoOn ? <Video className="mr-2 h-4 w-4" /> : <VideoOff className="mr-2 h-4 w-4" />}
                  <span className="hidden sm:inline">{isVideoOn ? "Video On" : "Video Off"}</span>
                </Button>
                <Button variant="outline" onClick={toggleAudio} disabled={hasCameraPermission === null || isRecording}>
                  {isAudioOn ? <Mic className="mr-2 h-4 w-4" /> : <MicOff className="mr-2 h-4 w-4" />}
                  <span className="hidden sm:inline">{isAudioOn ? "Audio On" : "Audio Off"}</span>
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Button size="icon" variant={isRecording ? "destructive" : "default"} onClick={toggleRecording} disabled={hasCameraPermission !== true}>
                  {isRecording ? <PauseCircle className="h-6 w-6" /> : <PlayCircle className="h-6 w-6" />}
                </Button>
                {lastRecordingUrl && (
                  <Button asChild variant="outline">
                    <a href={lastRecordingUrl} download={getDownloadFilename()}>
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
               <div ref={waveformContainerRef} className="h-20 w-full rounded-md bg-muted" />
            </div>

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
                    <div className="text-center text-sm text-muted-foreground">
                        {isMonitoring && (isAudioOn || isVideoOn) ? "Waiting for first analysis..." : "Enable video or audio to see analysis."}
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
      </div>
    </div>
  );
}

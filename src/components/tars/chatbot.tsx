
"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Bot, Send, Loader2, User, Mic, Video, StopCircle } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { chatWithTars, ChatWithTarsInput } from "@/ai/flows/chat-with-tars";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import WaveSurfer from "wavesurfer.js";
import RecordPlugin from "wavesurfer.js/dist/plugins/record.esm.js";
import { useUser } from "@/firebase";


type Message = {
  id: string;
  sender: "user" | "tars";
  text: string;
  videoUrl?: string;
  audioUrl?: string;
};

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { user } = useUser();
  const userAvatarPlaceholder = PlaceHolderImages.find((img) => img.id === 'user-avatar');
  const userAvatar = user?.photoURL || userAvatarPlaceholder?.imageUrl;
  const astronautName = user?.displayName || 'Cmdr. Eva Rostova';

  const { toast } = useToast();

  const [isRecording, setIsRecording] = useState<"audio" | "video" | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement>(null);
  
  const waveformContainerRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  useEffect(() => {
    if (isRecording === 'video' && mediaStreamRef.current && previewVideoRef.current) {
      previewVideoRef.current.srcObject = mediaStreamRef.current;
    }
  }, [isRecording]);
  
  const setupWaveform = (stream: MediaStream) => {
    if (waveformContainerRef.current) {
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
        height: 40,
        cursorWidth: 0,
        interact: false,
      });
  
      const record = wavesurferRef.current.registerPlugin(RecordPlugin.create({ scrollingWaveform: true, audioBitsPerSecond: 128000 }));
      record.startRecording({ stream });
    }
  };
  
  const destroyWaveform = () => {
    if (wavesurferRef.current) {
      wavesurferRef.current.destroy();
      wavesurferRef.current = null;
    }
  };

  const stopMediaStream = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && recordedChunksRef.current.length === 0) || isLoading) return;

    let audioDataUri: string | undefined;
    let videoDataUri: string | undefined;
    let audioUrl: string | undefined;
    let videoUrl: string | undefined;
    
    const currentRecordingType = isRecording;

    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
    }
    stopMediaStream();
    destroyWaveform();

    if (recordedChunksRef.current.length > 0 && currentRecordingType) {
      const mimeType = currentRecordingType === 'video' ? 'video/webm' : 'audio/webm';
      const blob = new Blob(recordedChunksRef.current, { type: mimeType });
      const dataUri = await blobToDataUrl(blob);
      const objectUrl = URL.createObjectURL(blob);

      if (currentRecordingType === 'video') {
        videoDataUri = dataUri;
        videoUrl = objectUrl;
      } else {
        audioDataUri = dataUri;
        audioUrl = objectUrl;
      }
    }
    
    const userMessage: Message = {
      id: Date.now().toString(),
      sender: "user",
      text: input,
      ...(videoUrl && { videoUrl }),
      ...(audioUrl && { audioUrl }),
    };
    setMessages((prev) => [...prev, userMessage]);
    
    setInput("");
    recordedChunksRef.current = [];
    setIsRecording(null);
    setIsLoading(true);

    try {
      const payload: ChatWithTarsInput = { message: input };
      if (videoDataUri) payload.videoDataUri = videoDataUri;
      if (audioDataUri) payload.audioDataUri = audioDataUri;
      
      const result = await chatWithTars(payload);
      const tarsMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: "tars",
        text: result.response,
      };
      setMessages((prev) => [...prev, tarsMessage]);
    } catch (error) {
      console.error("Failed to get response from TARS:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: "tars",
        text: "I seem to be having some trouble communicating. Please try again later.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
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

  const startRecording = async (type: "audio" | "video") => {
    if (isRecording) {
      stopRecording();
      return;
    }
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: type === 'video', 
        audio: true 
      });
      mediaStreamRef.current = stream;
      setIsRecording(type);
      recordedChunksRef.current = [];
      
      const mimeType = type === 'video' ? 'video/webm' : 'audio/webm';
      mediaRecorderRef.current = new MediaRecorder(stream, { mimeType });
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorderRef.current.start();
      toast({ title: `${type === 'video' ? 'Video' : 'Audio'} recording started` });
      
      if (type === 'audio') {
        setupWaveform(stream);
      }

    } catch (err) {
      console.error("Error accessing media devices:", err);
      toast({
        variant: "destructive",
        title: "Media Access Denied",
        description: `Please enable ${type} permissions to record.`,
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      stopMediaStream();
      destroyWaveform();
      toast({ title: "Recording stopped", description: "Your message is ready to send." });
      // Keep isRecording state until message is sent to show preview
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      setIsOpen(open);
      if (!open && isRecording) {
        stopRecording();
      }
    }}>
      <DialogTrigger asChild>
        <Button
          size="icon"
          className="h-12 w-12 md:h-14 md:w-14 rounded-full shadow-lg"
        >
          <Bot className="h-6 w-6" />
          <span className="sr-only">Open TARS Chat</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="flex h-[80vh] max-h-[700px] w-[90vw] max-w-2xl flex-col p-0">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="flex items-center gap-2">
            <Bot /> TARS Assistant
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="flex-1" ref={scrollAreaRef}>
          <div className="space-y-4 px-6 py-2">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex items-start gap-3",
                  message.sender === "user" && "justify-end"
                )}
              >
                {message.sender === "tars" && (
                  <Avatar className="h-8 w-8 border">
                    <div className="flex h-full w-full items-center justify-center bg-primary">
                      <Bot className="h-5 w-5 text-primary-foreground" />
                    </div>
                  </Avatar>
                )}
                <div
                  className={cn(
                    "max-w-[75%] rounded-lg p-3 text-sm",
                    message.sender === "tars"
                      ? "bg-muted"
                      : "bg-primary text-primary-foreground"
                  )}
                >
                  {message.text && <p>{message.text}</p>}
                  {message.videoUrl && (
                    <video src={message.videoUrl} controls className="mt-2 rounded-md max-w-full" />
                  )}
                  {message.audioUrl && (
                    <audio src={message.audioUrl} controls className="mt-2 w-full" />
                  )}
                </div>
                {message.sender === "user" && (
                   <Avatar className="h-8 w-8">
                     {userAvatar && <AvatarImage src={userAvatar} alt={astronautName} />}
                     <AvatarFallback>{astronautName.charAt(0)}</AvatarFallback>
                   </Avatar>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex items-start gap-3">
                <Avatar className="h-8 w-8 border">
                  <div className="flex h-full w-full items-center justify-center bg-primary">
                    <Bot className="h-5 w-5 text-primary-foreground" />
                  </div>
                </Avatar>
                <div className="rounded-lg bg-muted p-3">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              </div>
            )}
             {messages.length === 0 && !isLoading && (
              <div className="text-center text-sm text-muted-foreground p-8">
                <Bot className="mx-auto h-8 w-8 mb-2"/>
                <p>Hello, Commander. How can I assist you?</p>
              </div>
            )}
          </div>
        </ScrollArea>
        <DialogFooter className="flex-col items-stretch p-6 pt-2">
            {isRecording && (
                <div className="flex items-center gap-2 text-sm text-destructive mb-2">
                    <StopCircle className="h-4 w-4 animate-pulse" />
                    <span>Recording {isRecording}...</span>
                    {isRecording === 'video' && (
                        <video
                            ref={previewVideoRef}
                            autoPlay 
                            muted 
                            className="h-10 w-16 rounded border bg-black object-cover" 
                        />
                    )}
                    {isRecording === 'audio' && (
                       <div ref={waveformContainerRef} className="w-24 h-10"/>
                    )}
                </div>
            )}

          <form onSubmit={handleSendMessage} className="flex w-full gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isRecording ? 'Add a comment to your recording...' : 'Ask TARS anything...'}
              disabled={isLoading}
            />
            <Button type="button" variant={isRecording === 'audio' ? 'destructive' : 'outline'} size="icon" onClick={() => isRecording ? stopRecording() : startRecording('audio')} disabled={isLoading}>
                {isRecording === 'audio' ? <StopCircle /> : <Mic />}
            </Button>
            <Button type="button" variant={isRecording === 'video' ? 'destructive' : 'outline'} size="icon" onClick={() => isRecording ? stopRecording() : startRecording('video')} disabled={isLoading}>
                {isRecording === 'video' ? <StopCircle /> : <Video />}
            </Button>
            <Button type="submit" size="icon" disabled={isLoading || (!input.trim() && !isRecording)}>
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


"use client";

import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { ShieldAlert } from "lucide-react";
import { useRealtimeData } from "@/context/realtime-data-provider";
import { useToast } from "@/hooks/use-toast";

export default function EmergencyButton() {
  const [isOpen, setIsOpen] = useState(false);
  const { setActivityFeed } = useRealtimeData();
  const { toast } = useToast();

  const playBeep = () => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      if (!audioContext) return;
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(880, audioContext.currentTime); // A5 note
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime); // Lower volume

      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.2); // Beep for 0.2 seconds
    } catch (error) {
        console.error("Could not play beep sound:", error);
    }
  };

  const handleConfirm = () => {
    playBeep();
    
    const newAlert = {
      id: Date.now().toString(),
      type: "emergency" as const,
      title: "EMERGENCY PROTOCOL ACTIVATED",
      description: "User triggered a manual crisis alert. Ground team has been notified.",
      timestamp: Date.now(),
      icon: "ShieldAlert",
    };

    setActivityFeed((prev) => [newAlert, ...prev].slice(0, 10));

    toast({
      title: "Emergency Confirmed",
      description: "Ground support has been notified of your situation.",
      variant: "destructive",
      duration: 10000,
    });
    
    setIsOpen(false);
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialogTrigger asChild>
        <Button
          variant="destructive"
          size="icon"
          className="h-12 w-12 rounded-full shadow-lg md:h-14 md:w-14"
        >
          <ShieldAlert className="h-6 w-6" />
          <span className="sr-only">Emergency</span>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Emergency Protocol Activation</AlertDialogTitle>
          <AlertDialogDescription>
            You are about to activate the emergency protocol. Ground support will
            be notified immediately. Please confirm you want to proceed.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm}>
            Confirm Emergency
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

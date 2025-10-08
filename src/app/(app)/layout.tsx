
import type { Metadata } from 'next';
import Header from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { ShieldAlert } from 'lucide-react';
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
import Chatbot from '@/components/tars/chatbot';
import { RealtimeDataProvider } from '@/context/realtime-data-provider';
import { SessionTimeoutProvider } from '@/context/session-timeout-provider';


export const metadata: Metadata = {
  title: "Bitbybit Dashboard",
  description: "AI-powered psychological and physical well-being assistant.",
};

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RealtimeDataProvider>
      <SessionTimeoutProvider>
        <Header />
        <main className="min-h-[calc(100vh-4rem)] p-4 lg:p-6 bg-transparent">
          {children}
        </main>
        
        <footer className="pb-4 text-center text-sm">
          <p className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
            Copyright 2025 © Abhishesh Pathak.ks All Right Reserved.
          </p>
        </footer>
        
        <div className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50 flex flex-col gap-4">
          <Chatbot />
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="destructive"
                size="icon"
                className="h-12 w-12 md:h-14 md:w-14 rounded-full shadow-lg"
              >
                <ShieldAlert className="h-6 w-6" />
                <span className="sr-only">Emergency</span>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Emergency Protocol Activated</AlertDialogTitle>
                <AlertDialogDescription>
                  You have activated the emergency protocol. Ground support will be notified immediately. Please confirm you want to proceed.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction>Confirm Emergency</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </SessionTimeoutProvider>
    </RealtimeDataProvider>
  );
}

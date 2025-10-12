
import type { Metadata } from 'next';
import Header from '@/components/layout/header';
import Chatbot from '@/components/tars/chatbot';
import { RealtimeDataProvider } from '@/context/realtime-data-provider';
import { SessionTimeoutProvider } from '@/context/session-timeout-provider';
import EmergencyButton from '@/components/layout/emergency-button';
import { FirebaseClientProvider } from '@/firebase';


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
    <FirebaseClientProvider>
      <RealtimeDataProvider>
        <SessionTimeoutProvider>
          <Header />
          <main className="min-h-[calc(100vh-4rem)] p-4 lg:p-6 bg-transparent">
            {children}
          </main>
          
          <footer className="pb-4 text-center text-sm">
            <p className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
              Copyright 2025 © Abhishesh Pathak All Right Reserved.
            </p>
          </footer>
          
          <div className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50 flex flex-col gap-4">
            <Chatbot />
            <EmergencyButton />
          </div>
        </SessionTimeoutProvider>
      </RealtimeDataProvider>
    </FirebaseClientProvider>
  );
}

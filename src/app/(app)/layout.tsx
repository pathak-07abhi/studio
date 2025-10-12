
import type { Metadata } from 'next';
import Header from '@/components/layout/header';
import Chatbot from '@/components/tars/chatbot';
import { RealtimeDataProvider } from '@/context/realtime-data-provider';
import { SessionTimeoutProvider } from '@/context/session-timeout-provider';
import EmergencyButton from '@/components/layout/emergency-button';
import Link from 'next/link';
import { Github } from 'lucide-react';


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
          
          <footer className="pb-4 text-center text-sm text-muted-foreground">
            <p>
              Copyright 2025 © Abhishesh Pathak All Right Reserved.
            </p>
            <Link href="https://github.com/pathak-07abhi/bitbybit" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 mt-2 hover:text-primary transition-colors">
              <Github className="h-4 w-4" />
              View on GitHub
            </Link>
          </footer>
          
          <div className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50 flex flex-col gap-4">
            <Chatbot />
            <EmergencyButton />
          </div>
        </SessionTimeoutProvider>
      </RealtimeDataProvider>
  );
}

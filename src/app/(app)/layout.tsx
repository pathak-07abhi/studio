import type { Metadata } from 'next';
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
  SidebarRail,
} from "@/components/ui/sidebar";
import SidebarContent from '@/components/layout/sidebar-content';
import Header from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { Bot, ShieldAlert } from 'lucide-react';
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
    <SidebarProvider>
      <Sidebar variant="inset" collapsible="icon">
        <SidebarContent />
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <Header />
        <main className="min-h-[calc(100vh-4rem)] p-4 lg:p-6 bg-transparent">
          {children}
        </main>
        
        <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-4">
          <Chatbot />
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="destructive"
                size="icon"
                className="h-14 w-14 rounded-full shadow-lg"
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
      </SidebarInset>
    </SidebarProvider>
  );
}


"use client";

import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import SessionTimeoutDialog from '@/components/auth/session-timeout-dialog';

interface SessionTimeoutContextType {
  resetTimeout: () => void;
}

const SessionTimeoutContext = createContext<SessionTimeoutContextType | undefined>(undefined);

const SESSION_DURATION = 3 * 60 * 60 * 1000; // 3 hours
const WARNING_TIME = 5 * 60 * 1000; // 5 minutes

export function SessionTimeoutProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { toast } = useToast();
  const [isWarningDialogOpen, setWarningDialogOpen] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const warningTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const logout = useCallback(() => {
    if (isWarningDialogOpen) {
      setWarningDialogOpen(false);
    }
    toast({
      title: "Session Expired",
      description: "You have been logged out due to inactivity.",
      variant: "destructive",
    });
    router.push('/login');
  }, [router, toast, isWarningDialogOpen]);

  const showWarning = useCallback(() => {
    setWarningDialogOpen(true);
    timeoutRef.current = setTimeout(logout, WARNING_TIME);
  }, [logout]);
  
  const resetTimeout = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (warningTimeoutRef.current) {
      clearTimeout(warningTimeoutRef.current);
    }
    if (isWarningDialogOpen) {
      setWarningDialogOpen(false);
    }

    warningTimeoutRef.current = setTimeout(showWarning, SESSION_DURATION - WARNING_TIME);
  }, [showWarning, isWarningDialogOpen]);

  useEffect(() => {
    const events = ['mousemove', 'keydown', 'click', 'scroll'];

    const handleActivity = () => {
      resetTimeout();
    };

    events.forEach(event => {
      window.addEventListener(event, handleActivity);
    });

    resetTimeout(); // Initial setup

    return () => {
      events.forEach(event => {
        window.removeEventListener(event, handleActivity);
      });
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (warningTimeoutRef.current) {
        clearTimeout(warningTimeoutRef.current);
      }
    };
  }, [resetTimeout]);

  return (
    <SessionTimeoutContext.Provider value={{ resetTimeout }}>
      {children}
      <SessionTimeoutDialog
        isOpen={isWarningDialogOpen}
        onOpenChange={setWarningDialogOpen}
        onContinue={resetTimeout}
        onLogout={logout}
        countdown={WARNING_TIME / 1000}
      />
    </SessionTimeoutContext.Provider>
  );
}

export function useSessionTimeout() {
  const context = useContext(SessionTimeoutContext);
  if (context === undefined) {
    throw new Error('useSessionTimeout must be used within a SessionTimeoutProvider');
  }
  return context;
}

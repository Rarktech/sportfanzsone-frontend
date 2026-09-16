"use client";

import { useEffect } from "react";
import { UserProvider } from "@/app/context/UserContext";
import { Toaster } from "@/app/components/ui/sonner";
import OnboardingOrchestrator from "@/app/components/onboarding/OnboardingOrchestrator";

export function Providers({ children }: { children: React.ReactNode }) {
  // Suppress YouTube tracking errors (ERR_BLOCKED_BY_CLIENT)
  // These errors occur when ad blockers block YouTube's tracking requests
  // They don't affect video playback and are expected behavior
  useEffect(() => {
    const originalError = console.error;
    const originalWarn = console.warn;
    
    // Override console.error to filter YouTube blocked requests
    console.error = (...args: any[]) => {
      const message = args[0]?.toString() || '';
      // Suppress YouTube tracking/analytics errors blocked by ad blockers
      if (
        message.includes('youtube.com') && 
        (message.includes('ERR_BLOCKED_BY_CLIENT') || 
         message.includes('net::ERR_BLOCKED_BY_CLIENT'))
      ) {
        return; // Suppress this error
      }
      originalError.apply(console, args);
    };
    
    // Override console.warn to filter YouTube blocked requests
    console.warn = (...args: any[]) => {
      const message = args[0]?.toString() || '';
      // Suppress YouTube tracking/analytics warnings blocked by ad blockers
      if (
        message.includes('youtube.com') && 
        (message.includes('ERR_BLOCKED_BY_CLIENT') || 
         message.includes('net::ERR_BLOCKED_BY_CLIENT'))
      ) {
        return; // Suppress this warning
      }
      originalWarn.apply(console, args);
    };
    
    return () => {
      console.error = originalError;
      console.warn = originalWarn;
    };
  }, []);

  return (
    <UserProvider initialUser={null}>
      {children}
      <OnboardingOrchestrator />
      <Toaster />
    </UserProvider>
  );
}

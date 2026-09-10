import { redirect } from "next/navigation";
import OtpVerification from "@/app/(auth)/components/OtpVerification";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ session?: string; error?: string }>;
}) {
  const params = await searchParams;
  const sessionId = params.session;
  const error = params.error;

  // Only redirect if sessionId is completely missing
  if (!sessionId) {
    redirect("/auth/signup?error=invalid-session");
  }

  // Try to validate session with backend, but don't block on network/CORS errors
  // This allows the page to load even if server-side validation fails
  // Client-side will handle validation and show appropriate errors
  let isValid = false;
  try {
    const baseUrl = process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001";
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
    
    const response = await fetch(
      `${baseUrl}/api/auth/validate_session`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ sessionId }),
        signal: controller.signal,
      }
    );
    
    clearTimeout(timeoutId);
    const data = await response.json();
    isValid = response.ok && data.status === "success";
    
    // Only redirect if explicitly invalid (not on network errors)
    if (!isValid && response.ok) {
      // Server returned error response - session is invalid
      redirect(
        `/auth/signup?error=${encodeURIComponent(
          data.message || "invalid-session"
        )}`
      );
    }
  } catch (error) {
    // Network/CORS/timeout errors - don't redirect, let page load
    // Client-side validation will handle this
    console.warn("Session validation failed (non-blocking):", error instanceof Error ? error.message : "Unknown error");
    isValid = false; // Will be validated client-side
  }
  
  // If validation explicitly failed (not network error), redirect was already handled above
  // If network error occurred, page will load and client-side will handle it

  return <OtpVerification sessionId={sessionId} error={error} />;
}

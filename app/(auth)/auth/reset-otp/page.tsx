import { redirect } from "next/navigation";
import ResetOtpVerification from "@/app/(auth)/components/ResetOtpVerification";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ session?: string; error?: string }>;
}) {
  const params = await searchParams;
  const sessionId = params.session;
  const error = params.error;

  if (!sessionId) {
    redirect("/auth/forgot-password?error=invalid-session");
  }

  // Try to validate session with backend, but don't block on network/CORS errors
  let isValid = false;
  try {
    const baseUrl = process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001";
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(
      `${baseUrl}/api/auth/validate_reset_session`,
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
    
    if (!isValid && response.ok) {
      redirect(
        `/auth/forgot-password?error=${encodeURIComponent(
          data.message || "invalid-session"
        )}`
      );
    }
  } catch (error) {
    console.warn("Session validation failed (non-blocking):", error instanceof Error ? error.message : "Unknown error");
    isValid = false;
  }

  return <ResetOtpVerification sessionId={sessionId} error={error} />;
}




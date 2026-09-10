"use client";
import { useState, useEffect } from "react";
import Swal from "sweetalert2";

interface ApiResponse {
  status: "success" | "error";
  message?: string;
  token?: string;
  otpExpires?: number;
}

interface ValidateSessionResponse {
  status: "success" | "error";
  message?: string;
  otpExpires?: number;
}

export default function OtpVerification({
  sessionId,
  error: initialError,
}: {
  sessionId: string;
  error?: string;
}) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState(initialError || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [resendCooldown, setResendCooldown] = useState<number>(0);
  const [otpExpires, setOtpExpires] = useState<number | null>(null);

  const Toast = Swal.mixin({
    toast: true,
    position: "bottom-end",
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    didOpen: (toast) => {
      toast.onmouseenter = Swal.stopTimer;
      toast.onmouseleave = Swal.resumeTimer;
    },
  });

  // Fetch OTP expiry time on mount
  useEffect(() => {
    const fetchExpiryTime = async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001";
        const res = await fetch(
          `${baseUrl}/api/auth/validate_session`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ sessionId }),
          }
        );

        const data: ValidateSessionResponse = await res.json();
        if (res.ok && data.status === "success" && data.otpExpires) {
          // Convert to number if it's a string (from JSON)
          const expiresTimestamp = typeof data.otpExpires === 'string' 
            ? new Date(data.otpExpires).getTime() 
            : Number(data.otpExpires);
          
          if (!isNaN(expiresTimestamp) && expiresTimestamp > Date.now()) {
            setOtpExpires(expiresTimestamp);
            // Clear error if session is valid and expiry time is fetched
            setError((prevError) => {
              // Clear error if it's about invalid/expired session, otherwise keep it
              if (prevError && prevError.includes("Invalid or expired session")) {
                return "";
              }
              return prevError;
            });
          }
        } else if (res.ok && data.status === "error") {
          // Set error only if it's a new error from the server
          setError(data.message || "Invalid or expired OTP session");
        }
      } catch (error) {
        console.error("Error fetching expiry time:", error);
        // Don't set error on network failures, let the component handle it gracefully
      }
    };

    fetchExpiryTime();
  }, [sessionId]);

  // Countdown timer effect
  useEffect(() => {
    if (!otpExpires) return;

    const updateCountdown = () => {
      const now = Date.now();
      const remaining = Math.max(0, Math.floor((otpExpires - now) / 1000));
      setTimeRemaining(remaining);
    };

    // Update immediately
    updateCountdown();

    // Update every second
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [otpExpires]);

  // Resend cooldown timer effect
  useEffect(() => {
    if (resendCooldown <= 0) return;

    const interval = setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [resendCooldown]);

  // Format time as MM:SS
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleChange = (value: string, index: number) => {
    if (!/^\d?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < otp.length - 1) {
      const next = document.getElementById(`otp-${index + 1}`);
      if (next) (next as HTMLInputElement).focus();
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === "Backspace" && otp[index] === "" && index > 0) {
      const prev = document.getElementById(`otp-${index - 1}`);
      if (prev) (prev as HTMLInputElement).focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    const code = otp.join("");

    if (code.length !== 6) {
      setError("Please enter a valid 6-digit OTP.");
      setIsSubmitting(false);
      return;
    }

    try {
      const baseUrl = process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001";
      const res = await fetch(
        `${baseUrl}/api/auth/verify_otp`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ otp: code, sessionId }),
        }
      );

      const data: ApiResponse = await res.json();

      if (res.ok && data.status === "success") {
        if (!data.token) {
          setError("Authentication token not received. Please try again.");
          Toast.fire({
            icon: "error",
            title: "Authentication failed",
          });
          return;
        }

        const expires = new Date();
        expires.setHours(expires.getHours() + 2);
        
        // Check if we're actually on production domain (not just NODE_ENV)
        const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
        const isProd = hostname.includes('sportfanszone.com') && !hostname.includes('localhost');

        // Set cookie with proper domain for production only
        const cookieParts = [
          `userToken=${encodeURIComponent(data.token)}`,
          `expires=${expires.toUTCString()}`,
          `path=/`,
          isProd ? "Domain=.sportfanszone.com" : "",
          `SameSite=${isProd ? "None" : "Lax"}`,
          isProd ? "Secure" : ""
        ].filter(Boolean).join("; ");
        
        document.cookie = cookieParts;
        
        console.log("✅ Cookie set:", {
          hostname,
          isProd,
          cookieSet: document.cookie.includes('userToken')
        });

        // Use window.location for immediate redirect to ensure cookie is set
        window.location.href = "/user/dashboard";
        Toast.fire({
          icon: "success",
          title: "OTP verified successfully!",
        });
      } else {
        setError(data.message || "Invalid OTP. Please try again.");
        setOtp(["", "", "", "", "", ""]);
        Toast.fire({
          icon: "error",
          title: data.message || "Invalid OTP",
        });
      }
    } catch {
      setError("Error verifying OTP. Please try again.");
      setOtp(["", "", "", "", "", ""]);
      Toast.fire({
        icon: "error",
        title: "Error verifying OTP",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resendOtp = async () => {
    if (resendCooldown > 0 || timeRemaining > 0) return;

    try {
      const baseUrl = process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001";
      const res = await fetch(
        `${baseUrl}/api/auth/resend_otp`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ sessionId }),
        }
      );

      const data: ApiResponse = await res.json();

      if (res.ok && data.status === "success") {
        setError("");
        setOtp(["", "", "", "", "", ""]);
        setResendCooldown(60); // 60 second cooldown after resend
        
        // Use otpExpires from resend response if available
        if (data.otpExpires) {
          // Convert to number if it's a string (from JSON)
          const expiresTimestamp = typeof data.otpExpires === 'string' 
            ? new Date(data.otpExpires).getTime() 
            : Number(data.otpExpires);
          
          if (!isNaN(expiresTimestamp)) {
            setOtpExpires(expiresTimestamp);
          }
        } else {
          // Fallback: Fetch new expiry time if not in response
          try {
            const validateRes = await fetch(
              `${baseUrl}/api/auth/validate_session`,
              {
                method: "POST",
                credentials: "include",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ sessionId }),
              }
            );
            const validateData: ValidateSessionResponse = await validateRes.json();
            if (validateRes.ok && validateData.status === "success" && validateData.otpExpires) {
              // Convert to number if it's a string (from JSON)
              const expiresTimestamp = typeof validateData.otpExpires === 'string' 
                ? new Date(validateData.otpExpires).getTime() 
                : Number(validateData.otpExpires);
              
              if (!isNaN(expiresTimestamp)) {
                setOtpExpires(expiresTimestamp);
              }
            }
          } catch (error) {
            console.error("Error fetching new expiry time:", error);
          }
        }

        Toast.fire({
          icon: "success",
          title: "OTP has been resent to your email.",
        });
      } else {
        setError(data.message || "Failed to resend OTP. Please try again.");
        Toast.fire({
          icon: "error",
          title: data.message || "Failed to resend OTP",
        });
      }
    } catch {
      setError("Error resending OTP. Please try again.");
      Toast.fire({
        icon: "error",
        title: "Error resending OTP",
      });
    }
  };

  return (
    <main className="p-7 font-medium w-full min-h-screen pt-21 sm:pt-27 md:pt-35 bg-primary-gradient">
      <div className="text-center max-w-xs sm:max-w-sm md:max-w-md mx-auto">
        <h1 className="text-white text-2xl sm:text-3xl md:text-4xl font-bold mb-6">
          Enter OTP
        </h1>
        <p className="text-white/80 text-sm sm:text-md md:text-lg mb-4">
          We&apos;ve sent a 6-digit code to your email. Please enter it below.
        </p>

        {/* Countdown Timer Display */}
        {otpExpires && timeRemaining > 0 && (
          <div className="mb-4">
            <p className="text-white text-sm sm:text-base font-semibold">
              Code expires in: <span className="text-green-400">{formatTime(timeRemaining)}</span>
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="flex justify-center gap-2 sm:gap-3 mb-6">
            {otp.map((digit, index) => (
              <input
                key={index}
                id={`otp-${index}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                className="w-10 sm:w-12 md:w-14 h-12 sm:h-14 text-center border border-gray-400 rounded-md text-xl text-white font-bold focus:outline-none focus:ring-2 focus:ring-green-500"
                value={digit}
                onChange={(e) => handleChange(e.target.value, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
              />
            ))}
          </div>

          {error && (
            <p className="text-red-500 text-sm mb-4 font-semibold">{error}</p>
          )}

          <button className="formButton" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Verifying..." : "Verify"}
          </button>
        </form>

        <div className="text-sm sm:text-md md:text-lg font-bold mt-6">
          <span className="text-white/80">Didn&apos;t receive a code? </span>
          {resendCooldown > 0 ? (
            <span className="text-white/60">
              Resend in {formatTime(resendCooldown)}
            </span>
          ) : (
            <button
              type="button"
              onClick={resendOtp}
              className="text-white cursor-pointer hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={resendCooldown > 0 || (timeRemaining > 0 && otpExpires !== null)}
            >
              Resend
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

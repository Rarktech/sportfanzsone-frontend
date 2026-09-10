"use client";
import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import PasswordInputGroup from "@/app/(auth)/components/PasswordInputGroup";
import { resetPasswordSchema } from "@/lib/validation/resetPasswordSchema";
import Swal from "sweetalert2";
import lottie from "lottie-web";
import LoadingScreen from "@/app/components/ui/LoadingScreen";

type FormFields = {
  newPassword: string;
  confirmPassword: string;
};

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session");
  const animationContainer = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState<FormFields>({
    newPassword: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof FormFields, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (animationContainer.current) {
      const anim = lottie.loadAnimation({
        container: animationContainer.current,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        path: '/animations/globe-world.json'
      });
      
      return () => anim.destroy();
    }
  }, []);

  useEffect(() => {
    if (!sessionId) {
      router.push("/auth/forgot-password?error=invalid-session");
    }
  }, [sessionId, router]);

  const validateForm = () => {
    const result = resetPasswordSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: typeof errors = {};
      result.error.issues.forEach((issue) => {
        const key = issue.path[0] as keyof FormFields;
        fieldErrors[key] = issue.message;
      });
      setErrors(fieldErrors);
      return false;
    }
    setErrors({});
    return true;
  };

  const handleChange = <K extends keyof FormFields>(
    key: K,
    value: FormFields[K]
  ) => {
    setForm((prev) => {
      const updatedForm = { ...prev, [key]: value };
      const result = resetPasswordSchema.safeParse(updatedForm);
      if (!result.success) {
        const fieldError = result.error.issues.find(
          (issue) => issue.path[0] === key
        );
        setErrors((prevErrors) => ({
          ...prevErrors,
          [key]: fieldError?.message || "",
        }));
      } else {
        setErrors((prevErrors) => ({
          ...prevErrors,
          [key]: "",
        }));
      }
      return updatedForm;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (!sessionId) {
      Swal.fire({
        icon: "error",
        title: "Invalid session",
        text: "Please start the password reset process again.",
      });
      router.push("/auth/forgot-password");
      return;
    }

    setIsSubmitting(true);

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

    try {
      const baseUrl = process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001";
      const res = await fetch(
        `${baseUrl}/api/auth/reset_password`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            sessionId,
            newPassword: form.newPassword,
            confirmPassword: form.confirmPassword,
          }),
        }
      );

      const data = await res.json();

      if (res.ok && data.status === "success") {
        // Set sessionStorage for success toast on login page
        sessionStorage.setItem("passwordResetSuccess", "true");

        Toast.fire({
          icon: "success",
          title: "Password reset successfully",
        });

        setTimeout(() => {
          router.push("/auth/login");
        }, 1000);
      } else {
        Toast.fire({
          icon: "error",
          title: data.message || "Error resetting password",
        });
        if (data.errors?.length > 0) {
          const fieldErrors: typeof errors = {};
          data.errors.forEach(
            (error: { field: keyof FormFields; message: string }) => {
              fieldErrors[error.field] = error.message;
            }
          );
          setErrors((prevErrors) => ({ ...prevErrors, ...fieldErrors }));
        }
      }
    } catch {
      Toast.fire({
        icon: "error",
        title: "Error resetting password",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!sessionId) {
    return null; // Will redirect in useEffect
  }

  return (
    <main className="relative min-h-screen bg-primary-gradient overflow-hidden flex items-center justify-center">
      {/* Lottie Background */}
      <div 
        ref={animationContainer}
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{ zIndex: 0 }}
      />
      
      {/* Form content centered */}
      <div className="relative z-10 w-full max-w-xs sm:max-w-sm md:max-w-md px-7 py-21 sm:py-27 md:py-35">
        <h1 className="text-center text-white text-2xl sm:text-3xl md:text-4xl font-bold mb-6 sm:mb-7 md:mb-10">
          Reset Password
        </h1>

        <p className="text-white/80 text-sm sm:text-md md:text-lg text-center mb-6">
          Enter your new password below.
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <PasswordInputGroup
            id="newPassword"
            label="New Password"
            errors={errors as Partial<Record<keyof FormFields, string>>}
            form={form}
            handleChange={handleChange}
          />

          <PasswordInputGroup
            id="confirmPassword"
            label="Confirm Password"
            errors={errors as Partial<Record<keyof FormFields, string>>}
            form={form}
            handleChange={handleChange}
          />

          <button
            className="formButton mt-2"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Resetting..." : "Reset Password"}
          </button>
        </form>

        <div className="text-white/80 text-sm sm:text-md md:text-lg font-bold flex items-center justify-center gap-4 mt-6">
          <span>Remember your password?</span>
          <Link className="text-white" href="/auth/login">
            Login Now
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function ResetPassword() {
  return (
    <Suspense fallback={<LoadingScreen size="large" />}>
      <ResetPasswordContent />
    </Suspense>
  );
}




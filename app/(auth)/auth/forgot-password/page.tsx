"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import InputGroup from "@/app/(auth)/components/InputGroup";
import { z } from "zod";
import Swal from "sweetalert2";
import lottie from "lottie-web";

const emailSchema = z.object({
  email: z.string().email("Invalid email address"),
});

type FormFields = {
  email: string;
};

export default function ForgotPassword() {
  const router = useRouter();
  const animationContainer = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState<FormFields>({
    email: "",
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

  const validateForm = () => {
    const result = emailSchema.safeParse(form);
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
      const result = emailSchema.safeParse(updatedForm);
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
        `${baseUrl}/api/auth/forgot_password`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await res.json();

      if (res.ok && data.status === "success") {
        Toast.fire({
          icon: "success",
          title: "OTP sent to your email",
        });

        if (data.data?.sessionId) {
          setTimeout(() => {
            router.push(`/auth/reset-otp?session=${data.data.sessionId}`);
          }, 1000);
        } else {
          // Even if no sessionId (email doesn't exist), show success for security
          Toast.fire({
            icon: "info",
            title: "If an account exists, an OTP has been sent",
          });
        }
      } else {
        Toast.fire({
          icon: "error",
          title: data.message || "Error sending OTP",
        });
      }
    } catch {
      Toast.fire({
        icon: "error",
        title: "Error sending OTP",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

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
          Forgot Password
        </h1>

        <p className="text-white/80 text-sm sm:text-md md:text-lg text-center mb-6">
          Enter your email address and we&apos;ll send you an OTP to reset your password.
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <InputGroup
            id="email"
            label="Email"
            type="email"
            errors={errors}
            form={form}
            handleChange={handleChange}
          />

          <button
            className="formButton mt-2"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Sending..." : "Send OTP"}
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




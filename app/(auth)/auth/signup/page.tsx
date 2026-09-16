// app/auth/signup/page.tsx
"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import InputGroup from "@/app/(auth)/components/InputGroup";
import PasswordInputGroup from "@/app/(auth)/components/PasswordInputGroup";
import { signupSchema } from "@/lib/validation/signupSchema";
import Swal from "sweetalert2";
import lottie from "lottie-web";

type FormFields = {
  firstName: string;
  middleName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
  passwordConfirm: string;
  termsAndConditions: boolean;
};

type PasswordFormFields = Pick<FormFields, "password" | "passwordConfirm">;

export default function Signup() {
  const router = useRouter();
  const animationContainer = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState<FormFields>({
    firstName: "",
    middleName: "",
    lastName: "",
    username: "",
    email: "",
    password: "",
    passwordConfirm: "",
    termsAndConditions: false,
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof FormFields, string>>
  >({});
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
    const showAlert = sessionStorage.getItem("showLoginSuccessAlert");
    if (showAlert === "true") {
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
      Toast.fire({
        icon: "success",
        title: "Sign up successful",
      });
      sessionStorage.removeItem("showLoginSuccessAlert");
    }
  }, []);

  const handleGoogleAuth = async () => {
    sessionStorage.setItem("showLoginSuccessAlert", "true");
    const baseUrl = process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001";
    window.location.href = `${baseUrl}/api/auth/google`;
  };

  const validateForm = () => {
    const result = signupSchema.safeParse(form);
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
      const result = signupSchema.safeParse(updatedForm);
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
      const response = await fetch(
        `${baseUrl}/api/auth/signup`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(form),
        }
      );
      const data = await response.json();

      if (response.ok && data.status === "success") {
        const { sessionId } = data.data || {};
        console.log("✅ Signup successful - Data received:", data.data);
        console.log("🔗 Redirecting to OTP page with session:", sessionId);
        
        if (!sessionId) {
          console.error("❌ No session ID returned from server");
          throw new Error("No session ID returned");
        }
        
        // Show Toast notification first
        Toast.fire({
          icon: "success",
          title: "An OTP has been sent to your email",
        });
        
        // Then redirect after a short delay to ensure Toast is shown
        // Use absolute URL for better CDN/proxy compatibility
        const redirectUrl = `/auth/otp?session=${sessionId}`;
        console.log("🔄 Redirecting to:", redirectUrl);
        
        setTimeout(() => {
          try {
            window.location.href = redirectUrl;
          } catch (error) {
            console.error("❌ Redirect error:", error);
            // Fallback: try with full URL
            const fallbackUrl = `${window.location.origin}${redirectUrl}`;
            console.log("🔄 Trying fallback URL:", fallbackUrl);
            window.location.href = fallbackUrl;
          }
        }, 100);
      } else {
        Toast.fire({
          icon: "error",
          title: data.message || "Error signing up",
        });
        if (data.errors?.length > 0) {
          const fieldErrors: Partial<typeof errors> = {};
          data.errors.forEach(
            (error: { field: keyof FormFields; message: string }) => {
              fieldErrors[error.field] = error.message;
            }
          );
          setErrors(fieldErrors);
        }
      }
    } catch (error) {
      console.error("Signup error:", error);
      Toast.fire({
        icon: "error",
        title: "Error signing up",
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
          Sign up
        </h1>

        <div onClick={handleGoogleAuth} className="googleButtonContainer">
          <Image
            className="w-6 h-6 sm:w-6 sm:h-6 md:w-7.5 md:h-7.5"
            src="/svgs/google-icon-logo.svg"
            alt="Google logo"
            width={24}
            height={24}
          />
          <span className="text-sm sm:text-md md:text-lg font-bold">
            Sign up with Google
          </span>
        </div>

        <div className="flex items-center justify-center gap-4 mb-6 sm:mb-7 md:mb-10">
          <hr className="border-b w-full border-white" />
          <span className="md:text-lg text-white">or</span>
          <hr className="border-b w-full border-white" />
        </div>

        <form onSubmit={handleSubmit}>
          {[
            { id: "firstName", label: "First Name" },
            { id: "middleName", label: "Middle Name (optional)" },
            { id: "lastName", label: "Last Name" },
            { id: "username", label: "Username" },
            { id: "email", label: "Email", type: "email" },
          ].map(({ id, label, type = "text" }) => (
            <InputGroup
              key={id}
              id={id as keyof FormFields}
              label={label}
              type={type}
              errors={errors}
              form={form}
              handleChange={handleChange}
            />
          ))}

          {[
            { id: "password", label: "Password" },
            { id: "passwordConfirm", label: "Confirm Password" },
          ].map(({ id, label }) => (
            <PasswordInputGroup
              key={id}
              id={id as keyof PasswordFormFields}
              label={label}
              errors={
                errors as Partial<Record<keyof PasswordFormFields, string>>
              }
              form={{
                password: form.password,
                passwordConfirm: form.passwordConfirm,
              }}
              handleChange={handleChange}
            />
          ))}

          <label
            htmlFor="termsAndConditions"
            className="font-bold text-center flex items-center justify-center gap-2 cursor-pointer text-sm text-gray-700"
          >
            <input
              id="termsAndConditions"
              type="checkbox"
              className="w-5 h-5 accent-green-600 border-gray-300 rounded focus:ring-green-500 cursor-pointer"
              onChange={(e) =>
                handleChange("termsAndConditions", e.target.checked)
              }
              checked={form.termsAndConditions}
            />
            <span className="text-white/80 text-sm sm:text-md md:text-lg">
              Accept{" "}
              <Link className="text-white" href="/terms">
                terms and conditions
              </Link>
            </span>
          </label>
          {errors.termsAndConditions && (
            <p className="text-red-500 text-sm">{errors.termsAndConditions}</p>
          )}

          <button
            className="formButton mt-6"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Sign Up"}
          </button>
        </form>

        <div className="text-white/80 text-sm sm:text-md md:text-lg font-bold flex items-center justify-center gap-4 mb-6">
          <span>Already have an account?</span>
          <Link className="text-white" href="/auth/login">
            Login Now
          </Link>
        </div>
      </div>
    </main>
  );
}

"use client";
import { useState, useEffect, useContext, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import InputGroup from "@/app/(auth)/components/InputGroup";
import PasswordInputGroup from "@/app/(auth)/components/PasswordInputGroup";
import { loginSchema } from "@/lib/validation/loginSchema";
import Swal from "sweetalert2";
import { UserContext } from "@/app/context/UserContext";
import lottie from "lottie-web";

type FormFields = {
  email: string;
  password: string;
  rememberMe: boolean;
};

type PasswordFormFields = Pick<FormFields, "password">;

export default function Login() {
  const { setUser } = useContext(UserContext);
  const router = useRouter();
  const animationContainer = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState<FormFields>({
    email: "",
    password: "",
    rememberMe: false,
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
        title: "Login successful",
      });
      sessionStorage.removeItem("showLoginSuccessAlert");
    }

    // Check for password reset success message
    const passwordResetSuccess = sessionStorage.getItem("passwordResetSuccess");
    if (passwordResetSuccess === "true") {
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
        title: "Password changed successfully. You can now login.",
      });
      sessionStorage.removeItem("passwordResetSuccess");
    }
  }, []);

  const handleGoogleAuth = async () => {
    sessionStorage.setItem("showLoginSuccessAlert", "true");
    const baseUrl = process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001";
    window.location.href = `${baseUrl}/api/auth/google`;
  };

  const validateForm = () => {
    const result = loginSchema.safeParse(form);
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
      const result = loginSchema.safeParse(updatedForm);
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
        `${baseUrl}/api/auth/login`,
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

      if (res.ok || data.status === "success") {
        const isProd = process.env.NODE_ENV === "production";
        const expires = new Date();
        expires.setHours(expires.getHours() + 2);

        document.cookie = `userToken=${encodeURIComponent(
          data.token
        )}; expires=${expires.toUTCString()}; path=/; ${
          isProd ? "Domain=.sportfanszone.com;" : ""
        } SameSite=${isProd ? "None" : "Lax"}; ${isProd ? "Secure" : ""}`;

        setUser({ ...data.user });

        Toast.fire({
          icon: "success",
          title: "Login successful",
        });
        
        // Redirect immediately after setting user context
        setTimeout(() => {
          window.location.href = "/user/dashboard";
        }, 1000);
      } else {
        if (data.message) {
          Toast.fire({
            icon: "error",
            title: data.message,
          });
        }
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
        title: "Error signing in",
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
          Welcome Back
        </h1>

        {/* Google button */}
        <div onClick={handleGoogleAuth} className="googleButtonContainer">
          <Image
            className="w-6 h-6 sm:w-6 sm:h-6 md:w-7.5 md:h-7.5"
            src="/svgs/google-icon-logo.svg"
            alt="Google logo"
            width={24}
            height={24}
          />
          <span className="text-sm sm:text-md md:text-lg font-bold">
            Login with Google
          </span>
        </div>

        {/* Divider */}
        <div className="flex items-center justify-center gap-4 mb-6 sm:mb-7 md:mb-10">
          <hr className="border-white border-b w-full" />
          <span className="text-white md:text-lg">or</span>
          <hr className="border-white border-b w-full" />
        </div>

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

          <PasswordInputGroup
            id="password"
            label="Password"
            errors={errors as Partial<Record<keyof PasswordFormFields, string>>}
            form={{ password: form.password }}
            handleChange={handleChange}
          />

          {/* Forgot Password Link */}
          <div className="text-right mb-4">
            <Link
              href="/auth/forgot-password"
              className="text-white/80 text-sm sm:text-md md:text-lg hover:text-white underline"
            >
              Forgot Password?
            </Link>
          </div>

          {/* Remember Me */}
          <label
            htmlFor="rememberMe"
            className="font-bold text-center flex items-center justify-center gap-2 cursor-pointer text-sm text-gray-700"
          >
            <input
              id="rememberMe"
              type="checkbox"
              className="w-5 h-5 accent-blue-800 border-white 00 rounded focus:ring-blue-900 cursor-pointer"
              onChange={(e) => handleChange("rememberMe", e.target.checked)}
              checked={form.rememberMe}
            />
            <span className="text-white/80 text-sm sm:text-md md:text-lg">
              Remember me
            </span>
          </label>

          <button
            className="formButton mt-2"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Login"}
          </button>
        </form>

        <div className="text-white/80 text-sm sm:text-md md:text-lg font-bold flex items-center justify-center gap-4 mb-6">
          <span>Don&apos;t have an account?</span>
          <Link className="text-white" href="/auth/signup">
            Sign Up Now
          </Link>
        </div>
      </div>
    </main>
  );
}

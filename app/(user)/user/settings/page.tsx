"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SettingsSection from "@/app/(user)/components/settings/SettingsSection";
import clientFetcher from "@/lib/clientFetcher";
import { User } from "@/types";
import LoadingScreen from "@/app/components/ui/LoadingScreen";

export default function UserSettings() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await clientFetcher<{ status: string; user: User | null }>(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/user/get_user`,
          "GET"
        );
        
        if (response?.user) {
          setUser(response.user);
        } else {
          router.push("/auth/login");
        }
      } catch (error) {
        console.error("Failed to fetch user:", error);
        router.push("/auth/login");
      } finally {
        setLoading(false);
      }
    };

    // Use setTimeout to prevent Suspense issues
    const timeoutId = setTimeout(() => {
      fetchUser();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [router]);

  if (loading) {
    return <LoadingScreen size="medium" />;
  }

  if (!user) {
    return (
      <div className="min-h-screen w-[100%] px-4 py-10">
        <main className="font-medium max-w-400 mx-auto px-4">
          <section className="w-full max-w-300 mx-auto">
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-4">Please log in to access settings</h1>
              <a href="/auth/login" className="text-blue-600 hover:underline">Go to Login</a>
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-[100%] px-4 py-10">
      <main className="font-medium max-w-400 mx-auto px-4">
        <section className="w-full max-w-300 mx-auto">
          <SettingsSection user={user} />
        </section>
      </main>
    </div>
  );
}

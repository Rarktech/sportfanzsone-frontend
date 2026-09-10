"use client";

import { useEffect, useState, useContext } from "react";
import { useRouter } from "next/navigation";
import { AdminSidebar } from "@/app/(admin)/components/Sidebar";
import { SidebarInset, SidebarProvider } from "@/app/components/ui/sidebar";
import Header from "@/app/(admin)/components/Header";
import clientFetcher from "@/lib/clientFetcher";
import { User } from "@/types";
import { UserContext } from "@/app/context/UserContext";

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { setUser: setContextUser } = useContext(UserContext);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await clientFetcher<{ status: string; user: User | null }>(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/user/get_user`,
          "GET"
        );
        
        if (response?.user) {
          setUser(response.user);
          setContextUser(response.user); // Update the context
        } else {
          router.push("/auth/login");
        }
      } catch (error) {
        console.error("Failed to get user from cookie:", error);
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
  }, [router, setContextUser]);

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Please log in to access admin panel</h1>
          <a href="/auth/login" className="text-blue-600 hover:underline">Go to Login</a>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <AdminSidebar user={user} />
      <SidebarInset>
        <Header />
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}

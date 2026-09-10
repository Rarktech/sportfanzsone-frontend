"use client";

import { useEffect, useState, useContext } from "react";
import Header from "@/app/components/layout/UserHeader";
import LeftSidebar from "@/app/(pages)/components/LeftSidebar";
import { SidebarProvider } from "@/app/(pages)/context/SideBarContext";
import { UserContext } from "@/app/context/UserContext";
import clientFetcher from "@/lib/clientFetcher";
import { User } from "@/types";

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, setUser, isLoadingUser, setIsLoadingUser } = useContext(UserContext);

  useEffect(() => {
    const fetchUser = async () => {
      setIsLoadingUser(true);
      try {
        const response = await clientFetcher<{ status: string; user: User | null }>(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/user/get_user`,
          "GET"
        );
        setUser(response?.user || null);
      } catch (error) {
        console.error("Failed to get user from cookie:", error);
        setUser(null);
      } finally {
        setIsLoadingUser(false);
      }
    };

    // Use setTimeout to prevent Suspense issues
    const timeoutId = setTimeout(() => {
      fetchUser();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [setUser, setIsLoadingUser]);

  return (
    <SidebarProvider>
      <main className="font-medium mx-auto bg-gray-100">
        {/* Header */}
        <Header user={user} />

        {/* Main content */}
        <div className="flex items-start min-h-full">
          <div className="flex justify-between w-[100%]">
            {/* Left Sidebar */}
            <LeftSidebar />

            {children}
          </div>
        </div>
      </main>
    </SidebarProvider>
  );
}

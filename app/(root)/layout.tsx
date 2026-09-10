"use client";

import { useEffect, useContext } from "react";
import ConditionalHeader from "@/app/components/layout/ConditionalHeader";
import Footer from "@/app/components/layout/Footer";
import clientFetcher from "@/lib/clientFetcher";
import { User } from "@/types";
import { UserContext } from "@/app/context/UserContext";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { setUser } = useContext(UserContext);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await clientFetcher<{ status: string; user: User | null }>(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/user/get_user`,
          "GET"
        );
        setUser(response?.user || null);
      } catch (error) {
        // Silently handle errors - root pages should be accessible to all users
        // Only log error if it's not a network/auth error
        if (error instanceof Error && !error.message.includes("Failed to fetch") && !error.message.includes("401")) {
          console.error("Failed to get user from cookie:", error);
        }
        setUser(null);
      }
    };

    // Use setTimeout to prevent Suspense issues
    const timeoutId = setTimeout(() => {
      fetchUser();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [setUser]);

  return (
    <>
      <ConditionalHeader />
      {children}
      <Footer />
    </>
  );
}

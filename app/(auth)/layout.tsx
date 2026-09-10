"use client";

import { useEffect, useState, useContext } from "react";
import Header from "@/app/components/layout/Header";
import Footer from "@/app/components/layout/Footer";
import clientFetcher from "@/lib/clientFetcher";
import { User } from "@/types";
import { UserContext } from "@/app/context/UserContext";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { user, setUser } = useContext(UserContext);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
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
        setLoading(false);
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
      <Header user={user} theme="dark" />
      {children}
      <Footer />
    </>
  );
}

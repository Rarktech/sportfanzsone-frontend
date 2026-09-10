"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { User, Post } from "@/types";
import clientFetcher from "@/lib/clientFetcher";
import PublicProfileHeader from "@/app/(pages)/components/account/PublicProfileHeader";
import PublicPostsSection from "@/app/(pages)/components/account/PublicPostsSection";
import PublicDashboardSidebar from "@/app/(pages)/components/account/PublicDashboardSidebar";
import MobileHamburger from "@/app/components/ui/MobileHamburger";
import { FiX } from "react-icons/fi";
import { Button } from "@/app/components/ui/button";
import LoadingScreen from "@/app/components/ui/LoadingScreen";

export default function PublicProfile() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const params = useParams();
  const router = useRouter();

  // Prevent body scroll when sidebar is open
  useEffect(() => {
    if (isSidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isSidebarOpen]);

  const username = params.id as string;

  useEffect(() => {
    const fetchUser = async () => {
      try {
        if (!username) {
          setError("Username not provided");
          setLoading(false);
          return;
        }

        // Decode URL-encoded username first
        const decodedUsername = decodeURIComponent(username);
        console.log("Original username:", username);
        console.log("Decoded username:", decodedUsername);
        
        // Remove @ symbol if present
        const cleanUsername = decodedUsername.startsWith('@') ? decodedUsername.slice(1) : decodedUsername;
        console.log("Clean username:", cleanUsername);
        
        const apiUrl = `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/get_user_by_username/${cleanUsername}`;
        console.log("API URL:", apiUrl);
        
        const data = await clientFetcher<{ status: string; user: User | null }>(
          apiUrl,
          "GET"
        );
        
        if (data?.user) {
          setUser(data.user);
        } else {
          setError("User not found");
        }
      } catch (error) {
        console.error("Failed to fetch user:", error);
        setError("Failed to load user profile");
      } finally {
        setLoading(false);
      }
    };

    // Use setTimeout to prevent Suspense issues
    const timeoutId = setTimeout(() => {
      fetchUser();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [username]);

  if (loading) {
    return <LoadingScreen size="large" />;
  }

  if (error || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">User Not Found</h1>
          <p className="text-gray-600 mb-4">{error || "The user you're looking for doesn't exist."}</p>
          <Button onClick={() => router.back()}>
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Sticky Right Sidebar Hamburger - Mobile Only */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="lg:hidden fixed top-24 right-4 z-30 w-12 h-12 bg-gradient-to-b from-blue-50 to-indigo-100 border-2 border-blue-200 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300"
      >
        <div className="flex flex-col gap-1">
          <div className={`w-4 h-0.5 bg-blue-600 transition-all duration-300 ${isSidebarOpen ? 'rotate-45 translate-y-1.5' : ''}`}></div>
          <div className={`w-4 h-0.5 bg-blue-600 transition-all duration-300 ${isSidebarOpen ? 'opacity-0' : ''}`}></div>
          <div className={`w-4 h-0.5 bg-blue-600 transition-all duration-300 ${isSidebarOpen ? '-rotate-45 -translate-y-1.5' : ''}`}></div>
        </div>
      </button>

      {/* Main Content - Centered like user dashboard */}
      <div className="min-h-screen w-[100%] px-4 py-10">
        <PublicProfileHeader user={user} />
        <PublicPostsSection userId={user.id} initialPosts={[]} />
      </div>

      {/* Desktop Right Sidebar - No white background */}
      <div className="hidden min-[908px]:flex min-h-screen w-120 mr-4 mt-4">
        <PublicDashboardSidebar user={user} />
      </div>

      {/* Mobile Sidebar - Blue gradient with proper blur */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          style={{ 
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100vw',
            height: '100vh'
          }}
        />
      )}
      
      <div className={`lg:hidden fixed top-0 right-0 z-50 transition-transform duration-300 ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'} h-screen w-80 bg-gradient-to-b from-blue-50 to-indigo-100 shadow-lg`}>
        <div className="p-4 h-full overflow-y-auto" style={{ paddingTop: '5rem' }}>
          <div className="flex items-center justify-end mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsSidebarOpen(false)}
              className="p-2 hover:bg-blue-100"
            >
              <FiX className="h-5 w-5 text-blue-600" />
            </Button>
          </div>
          <PublicDashboardSidebar user={user} />
        </div>
      </div>
    </>
  );
}

"use client";

import { useEffect, useState, useContext } from "react";
import { useRouter } from "next/navigation";
import type { DriveStep } from "driver.js";
import { User } from "@/types";
import clientFetcher from "@/lib/clientFetcher";
import ProfileHeader from "@/app/(user)/components/dashboard/ProfileHeader";
import PostsSection from "@/app/(user)/components/dashboard/PostsSection";
import DashboardSidebar from "@/app/(user)/components/dashboard/DashboardSidebar";
import MobileHamburger from "@/app/components/ui/MobileHamburger";
import { FiX } from "react-icons/fi";
import { Button } from "@/app/components/ui/button";
import { UserContext } from "@/app/context/UserContext";
import LoadingScreen from "@/app/components/ui/LoadingScreen";
import { useTourStep } from "@/app/(user)/components/onboarding/useTourStep";

const tourSteps: DriveStep[] = [
  {
    element: "#tour-create-post",
    popover: {
      title: "Create a post",
      description: "Share updates, news, or highlights with your fellow fans here.",
      side: "bottom",
    },
  },
  {
    element: "#tour-fan-clubs",
    popover: {
      title: "Fan your clubs",
      description:
        "Add the clubs you support here — this shows on your profile so others can see who you fan.",
      side: "left",
    },
  },
  {
    element: "#tour-leagues-follow",
    popover: {
      title: "Leagues you follow",
      description: "Follow leagues to keep up with their clubs and topics.",
      side: "left",
    },
  },
  {
    element: "#tour-clubs-follow",
    popover: {
      title: "Clubs you follow",
      description: "Follow clubs to see their posts in your feed.",
      side: "left",
    },
  },
  {
    element: "#tour-notifications",
    popover: {
      title: "Notifications",
      description: "Stay on top of replies, likes, and follows here.",
      side: "bottom",
    },
  },
];

// On mobile, "Leagues/Clubs you follow" live in a slide-in drawer behind a
// toggle button instead of an always-visible sidebar, so point at the toggle
// with combined copy rather than the (off-screen) cards themselves.
const mobileTourSteps: DriveStep[] = [
  {
    element: "#tour-create-post",
    popover: {
      title: "Create a post",
      description: "Share updates, news, or highlights with your fellow fans here.",
      side: "bottom",
    },
  },
  {
    element: "#tour-fan-clubs",
    popover: {
      title: "Fan your clubs",
      description:
        "Add the clubs you support here — this shows on your profile so others can see who you fan.",
      side: "bottom",
    },
  },
  {
    element: "#tour-dashboard-sidebar-toggle",
    popover: {
      title: "Leagues & clubs you follow",
      description: "Tap here to see the leagues and clubs you follow.",
      side: "left",
    },
  },
  {
    element: "#tour-notifications",
    popover: {
      title: "Notifications",
      description: "Stay on top of replies, likes, and follows here.",
      side: "bottom",
    },
  },
];

export default function UserDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const router = useRouter();
  const { setUser: setContextUser } = useContext(UserContext);

  useTourStep("dashboard", tourSteps, { mobileSteps: mobileTourSteps });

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

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await clientFetcher<{ status: string; user: User | null }>(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/user/get_user`,
          "GET"
        );
        
        if (data?.user) {
          setUser(data.user);
          setContextUser(data.user); // Update the context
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
  }, [router, setContextUser]);

  if (loading) {
    return <LoadingScreen size="large" />;
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Please log in to access your dashboard</h1>
          <a href="/auth/login" className="text-blue-600 hover:underline">Go to Login</a>
        </div>
      </div>
    );
  }

  return (
    <>
      <div>
        <ProfileHeader user={user} />
        <PostsSection userId={user.id} initialPosts={[]} />
      </div>

      {/* Sticky Right Sidebar Hamburger - Mobile Only */}
      <button
        id="tour-dashboard-sidebar-toggle"
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="lg:hidden fixed top-20 right-4 z-30 w-12 h-12 bg-gradient-to-b from-blue-50 to-indigo-100 border-2 border-blue-200 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300"
      >
        <div className="flex flex-col gap-1">
          <div className={`w-4 h-0.5 bg-blue-600 transition-all duration-300 ${isSidebarOpen ? 'rotate-45 translate-y-1.5' : ''}`}></div>
          <div className={`w-4 h-0.5 bg-blue-600 transition-all duration-300 ${isSidebarOpen ? 'opacity-0' : ''}`}></div>
          <div className={`w-4 h-0.5 bg-blue-600 transition-all duration-300 ${isSidebarOpen ? '-rotate-45 -translate-y-1.5' : ''}`}></div>
        </div>
      </button>

      {/* Mobile Sidebar with proper blur */}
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
      
      <div className={`fixed top-0 right-0 z-50 transition-transform duration-300 ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'} h-screen w-80 bg-gradient-to-b from-blue-50 to-indigo-100 shadow-lg`}>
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
          <DashboardSidebar omitTourIds />
        </div>
      </div>
    </>
  );
}

"use client";

import { useEffect, useState, useContext, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import TopicCard from "@/app/(pages)/components/topics/TopicCard";
import clientFetcher from "@/lib/clientFetcher";
import BackButton from "@/app/components/ui/BackButton";
import TopicsSidebar from "@/app/(pages)/components/topics/TopicsSidebar";
import TopicsUserSidebar from "@/app/(pages)/components/topics/TopicsUserSidebar";
import TopicsSidebarAds from "@/app/(pages)/components/topics/TopicsSidebarAds";
import TopicsSidebarSkeleton from "@/app/(pages)/components/topics/TopicsSidebarSkeleton";
import MobileHamburger from "@/app/components/ui/MobileHamburger";
import { FiX, FiArrowRight } from "react-icons/fi";
import { Button } from "@/app/components/ui/button";
import { TopicPageData } from "@/types";
import AdvertisementsDisplay from "@/app/components/ui/AdvertisementsDisplay";
import { UserContext } from "@/app/context/UserContext";
import Link from "next/link";
import LoadingScreen from "@/app/components/ui/LoadingScreen";

function TopicsContent() {
  const searchParams = useSearchParams();
  const clubId = searchParams?.get("club") as string;
  const query = searchParams?.get("q") as string;
  const { user } = useContext(UserContext);
  const [topics, setTopics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [clubName, setClubName] = useState<string>("");
  const [emptyMessage, setEmptyMessage] = useState<string | null>(null);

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

  const fetchTopics = useCallback(async () => {
    console.log('🔍 Fetching topics...');
    setLoading(true);
    setError(null);
    try {
      const url = `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/pages/topics${clubId ? `?club=${clubId}` : query ? `?q=${query}` : ""}`;
      console.log('🔍 Topics API URL:', url);
      
      const response = await clientFetcher<TopicPageData & { club?: { id: string; name: string; description: string; logo: string; backgroundImage: string }; message?: string }>(url);
      console.log('🔍 Topics API Response:', response);
      console.log('🔍 Topics count:', response?.topics?.length);
      console.log('🔍 Message:', response?.message);
      
      setTopics(response?.topics || []);
      setEmptyMessage(response?.message || null);
      
      // Set club name if club data is available
      if (response?.club?.name) {
        setClubName(response.club.name);
      }
    } catch (err) {
      console.error("Error fetching topics:", err);
      setError("Failed to load topics");
    } finally {
      setLoading(false);
    }
  }, [clubId, query]);

  useEffect(() => {
    fetchTopics();
  }, [fetchTopics]);

  // Listen for club follow/unfollow events to refresh topics
  useEffect(() => {
    const handleClubFollowToggle = (event: CustomEvent) => {
      console.log('🔍 Club toggle event received:', event.detail);
      const { action, clubId: toggledClubId } = event.detail;
      
      // Only refresh if we're on the filtered topics page (no clubId param) and user unfollowed a club
      if (!clubId && !query && action === 'unfollow') {
        console.log('🔍 Unfollowed club on filtered page - refetching topics');
        fetchTopics();
      }
    };

    window.addEventListener('clubFollowToggle', handleClubFollowToggle as EventListener);
    
    return () => {
      window.removeEventListener('clubFollowToggle', handleClubFollowToggle as EventListener);
    };
  }, [clubId, query, fetchTopics]);

  if (loading) {
    return <LoadingScreen size="medium" />;
  }

  if (error) {
    return (
      <div className="min-h-screen w-[100%] px-4 py-10">
        <div className="flex items-center gap-2">
          <BackButton />
          <p className="text-center">Error loading topics</p>
        </div>
      </div>
    );
  }

  if (!topics || topics.length === 0) {
    console.log('🔍 Empty state check - user:', user, 'clubId:', clubId, 'emptyMessage:', emptyMessage);
    // Check if user is logged in and show appropriate message
    if (user && !clubId && emptyMessage) {
      console.log('✅ Showing empty state with leagues link');
      return (
        <div className="min-h-screen w-[100%] px-4 py-10">
          <div className="flex flex-col items-center justify-center gap-6 py-12">
            <BackButton />
            <div className="text-center max-w-md">
              <h3 className="text-xl font-semibold mb-2">No Topics Yet</h3>
              <p className="text-gray-600 mb-6">
                Follow some clubs to see topics from your favorite teams!
              </p>
              <Link href="/leagues" className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors">
                Browse Clubs
                <FiArrowRight />
              </Link>
            </div>
          </div>
        </div>
      );
    }
    
    // Default empty state for other cases
    return (
      <div className="min-h-screen w-[100%] px-4 py-10">
        <div className="flex items-center gap-2">
          <BackButton />
          <p className="text-center">No topics available</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen w-[100%] px-4 py-10">
        <main className="font-medium max-w-400 mx-auto px-4">
          <section className="w-full max-w-300 mx-auto">
            <div className="flex gap-3 items-center justify-between">
              <div className="flex gap-3">
                <BackButton />
                <h2 className="font-bold text-2xl sm:text-3xl md:text-4xl">
                  {clubId ? clubName || "Topics" : "My Topics"}
                </h2>
              </div>
            </div>

            <div className="flex flex-col gap-6 max-w-250 mx-auto w-full mt-10">
              {topics.map((topic, index) => (
                <div key={index}>
                  <TopicCard topic={topic} />
                  {/* Show ad every 5 posts */}
                  {(index + 1) % 5 === 0 && (
                    <AdvertisementsDisplay 
                      adType="topics_card" 
                      clubId={clubId}
                      className="mt-6"
                    />
                  )}
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>
      
      {/* Desktop Sidebar */}
      <div className="hidden md:flex min-h-screen w-120 mr-4 mt-4">
        <Suspense fallback={<TopicsSidebarSkeleton />}>
          {user ? (
            clubId ? <TopicsSidebar /> : <TopicsUserSidebar />
          ) : (
            <TopicsSidebarAds />
          )}
        </Suspense>
      </div>

      {/* Sticky Right Sidebar Hamburger - Mobile Only (only for logged-in users) */}
      {user && (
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
      )}

      {/* Mobile Sidebar with proper blur - only for logged-in users */}
      {user && isSidebarOpen && (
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
      
      {user && (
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
            <Suspense fallback={<TopicsSidebarSkeleton />}>
              {clubId ? <TopicsSidebar /> : <TopicsUserSidebar />}
            </Suspense>
          </div>
        </div>
      )}
    </>
  );
}

export default function TopicsPage() {
  return (
    <Suspense fallback={<LoadingScreen size="medium" />}>
      <TopicsContent />
    </Suspense>
  );
}

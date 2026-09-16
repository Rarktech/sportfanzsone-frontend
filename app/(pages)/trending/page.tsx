"use client";

import { useState, useEffect, useContext, Suspense } from "react";
import TopicCard from "@/app/(pages)/components/topics/TopicCard";
import TimeFilterToggle from "@/app/components/ui/TimeFilterToggle";
import BackButton from "@/app/components/ui/BackButton";
import TopicsUserSidebar from "@/app/(pages)/components/topics/TopicsUserSidebar";
import TopicsSidebarAds from "@/app/(pages)/components/topics/TopicsSidebarAds";
import TopicsSidebarSkeleton from "@/app/(pages)/components/topics/TopicsSidebarSkeleton";
import AdvertisementsDisplay from "@/app/components/ui/AdvertisementsDisplay";
import { Button } from "@/app/components/ui/button";
import { FiX } from "react-icons/fi";
import clientFetcher from "@/lib/clientFetcher";
import { getApiUrl } from "@/lib/apiConfig";
import { UserContext } from "@/app/context/UserContext";
import LoadingScreen from "@/app/components/ui/LoadingScreen";

export default function TrendingPage() {
  const { user } = useContext(UserContext);
  const [topics, setTopics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeFilter, setTimeFilter] = useState("24h");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Prevent body scroll when the mobile sidebar drawer is open
  useEffect(() => {
    document.body.style.overflow = isSidebarOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isSidebarOpen]);

  useEffect(() => {
    const fetchTrending = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await clientFetcher<{ trending: any[] }>(
          `${getApiUrl("/api/root/get_trending_topics")}?timeFilter=${timeFilter}`
        );
        setTopics(response?.trending || []);
      } catch (err) {
        console.error("Error fetching trending topics:", err);
        setError("Failed to load trending topics");
      } finally {
        setLoading(false);
      }
    };

    fetchTrending();
  }, [timeFilter]);

  if (loading) {
    return <LoadingScreen size="medium" />;
  }

  return (
    <>
      <div className="min-h-screen w-[100%] px-4 py-10">
        <main className="font-medium max-w-400 mx-auto px-4">
          <section className="w-full max-w-300 mx-auto">
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
              <div className="flex gap-3 items-center">
                <BackButton />
                <h2 className="font-bold text-2xl sm:text-3xl md:text-4xl">Trending</h2>
              </div>
              <TimeFilterToggle onFilterChange={setTimeFilter} currentFilter={timeFilter} />
            </div>

            {error ? (
              <p className="text-center mt-10 text-red-500">{error}</p>
            ) : topics.length === 0 ? (
              <p className="text-center mt-10">No trending topics right now — check back later.</p>
            ) : (
              <div className="flex flex-col gap-6 max-w-250 mx-auto w-full mt-10">
                {topics.map((topic, index) => (
                  <div key={topic.id || index}>
                    <TopicCard topic={topic} isTrending />
                    {/* Show ad every 5 posts, same as My Topics */}
                    {(index + 1) % 5 === 0 && (
                      <AdvertisementsDisplay adType="topics_card" className="mt-6" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>

      {/* Desktop Sidebar — same structure as My Topics */}
      <div className="hidden md:flex min-h-screen w-120 mr-4 mt-4">
        <Suspense fallback={<TopicsSidebarSkeleton />}>
          {user ? <TopicsUserSidebar /> : <TopicsSidebarAds />}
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
              <TopicsUserSidebar />
            </Suspense>
          </div>
        </div>
      )}
    </>
  );
}

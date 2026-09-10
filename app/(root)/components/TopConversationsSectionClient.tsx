"use client";

import { useState, useEffect } from "react";
import PostCard from "@/app/(root)/components/PostCard";
import clientFetcher from "@/lib/clientFetcher";
import { getApiUrl } from "@/lib/apiConfig";
import { Post } from "@/types";
import TimeFilterToggle from "@/app/components/ui/TimeFilterToggle";

interface TopConversationsSectionClientProps {
  initialPosts: Post[];
}

const TopConversationsSectionClient = ({ initialPosts }: TopConversationsSectionClientProps) => {
  const [posts, setPosts] = useState<Post[]>(initialPosts || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeFilter, setTimeFilter] = useState("24h");

  useEffect(() => {
    const fetchTopConversations = async () => {
      try {
        setLoading(true);
        const data = await clientFetcher<{ conversations: Post[] }>(
          `${getApiUrl("/api/root/get_top_conversations")}?timeFilter=${timeFilter}`
        );
        setPosts(data?.conversations || []);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch top conversations:", err);
        setError("Failed to load top conversations");
      } finally {
        setLoading(false);
      }
    };

    // Fetch on initial mount if no initial posts provided (client-side fallback)
    // This handles cases where server-side fetch failed
    if ((!initialPosts || initialPosts.length === 0) && timeFilter === "24h") {
      fetchTopConversations();
    }
    
    // Fetch when filter changes (not on initial mount with default filter)
    if (timeFilter !== "24h") {
      fetchTopConversations();
    }
  }, [timeFilter, initialPosts]);

  const handleTimeFilterChange = (filter: string) => {
    setTimeFilter(filter);
  };

  if (loading) {
    return (
      <section className="font-medium bg-primary-gradient">
        <div className="w-full p-10 mx-auto max-w-300">
          <h2 className="text-white font-bold text-2xl sm:text-3xl md:text-4xl text-center mb-10">
            Top Conversations
          </h2>
          <div className="flex justify-center items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="font-medium bg-gray-800 text-center py-20 text-red-500">
        Failed to load top conversations. Please try again later.
      </section>
    );
  }

  if (posts.length === 0) {
    return (
      <section className="font-medium bg-gray-800 text-center py-20 text-white">
        No conversations available at the moment.
      </section>
    );
  }

  return (
    <section className="font-medium bg-primary-gradient">
      <div className="w-full p-10 mx-auto max-w-300">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-10 gap-4">
          <h2 className="text-white font-bold text-2xl sm:text-3xl md:text-4xl text-center sm:text-left">
            Top Conversations
          </h2>
          <TimeFilterToggle 
            onFilterChange={handleTimeFilterChange}
            currentFilter={timeFilter}
          />
        </div>

        <div className="flex flex-col items-center gap-8">
          {posts.slice(0, 30).map((post) => (
            <PostCard key={post.id} {...post} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default TopConversationsSectionClient;


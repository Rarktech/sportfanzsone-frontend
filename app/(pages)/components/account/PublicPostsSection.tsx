"use client";

import { useState, useEffect } from "react";
import { Post } from "@/types";
import clientFetcher from "@/lib/clientFetcher";
import PublicPostCard from "./PublicPostCard";

interface PublicPostsSectionProps {
  userId: string;
  initialPosts: Post[];
}

export default function PublicPostsSection({ userId, initialPosts }: PublicPostsSectionProps) {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [loading, setLoading] = useState(false);

  const fetchAllPosts = async () => {
    try {
      setLoading(true);
      const response = await clientFetcher<{ posts: Post[] }>(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/get_user_posts/${userId}`,
        "GET"
      );

      setPosts(response.posts || []);
    } catch (error) {
      console.error("Failed to fetch posts:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialPosts && initialPosts.length > 0) {
      setPosts(initialPosts);
    } else {
      fetchAllPosts();
    }
  }, [userId]);

  if (posts.length === 0 && !loading) {
    return (
      <div className="p-8 text-center">
        <div className="text-gray-500 text-lg">No posts yet</div>
        <p className="text-gray-400 mt-2">This user hasn't shared any posts.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Posts</h2>
      
      <div className="space-y-6">
        {posts.map((post) => (
          <PublicPostCard key={post.id} post={post} />
        ))}
      </div>

      {loading && (
        <div className="text-center mt-8 text-gray-500">Loading posts...</div>
      )}
    </div>
  );
}

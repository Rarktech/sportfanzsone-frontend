import { create } from "zustand";
import { Post } from "@/types";
import clientFetcher from "@/lib/clientFetcher";

interface PostState {
  posts: Post[];
  setPosts: (posts: Post[] | null | undefined) => void;
  addPost: (post: Post | null | undefined) => void;
  removePost: (postId: string) => void;
  fetchNewPosts: (userId: string, since?: string) => Promise<void>;
  fetchMorePosts: (userId: string, page: number) => Promise<boolean>;
}

export const usePostStore = create<PostState>((set, get) => ({
  posts: [],
  setPosts: (posts) => set({ posts: Array.isArray(posts) ? posts : [] }),
  addPost: (post) => {
    if (post && typeof post === "object" && "id" in post) {
      set((state) => ({ posts: [post, ...state.posts] }));
    }
  },
  removePost: (postId) => {
    set((state) => ({
      posts: state.posts.filter((post) => post.id !== postId),
    }));
  },
  fetchNewPosts: async (userId, since) => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001";
      const url = since
        ? `${baseUrl}/api/get_user_posts/${userId}?since=${since}`
        : `${baseUrl}/api/get_user_posts/${userId}`;
      const response: { posts: Post[] } = await clientFetcher(url, "GET");
      const newPosts = Array.isArray(response.posts) ? response.posts : [];
      if (newPosts.length > 0) {
        set((state) => ({
          posts: [...newPosts, ...state.posts],
        }));
      }
    } catch (error) {
      console.error("Failed to fetch new posts:", error);
    }
  },
  fetchMorePosts: async (userId, page) => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001";
      const response: { posts: Post[] } = await clientFetcher(
        `${baseUrl}/api/get_user_posts/${userId}`,
        "GET"
      );
      const newPosts = Array.isArray(response.posts) ? response.posts : [];
      if (newPosts.length > 0) {
        set((state) => ({
          posts: [...state.posts, ...newPosts],
        }));
      }
      return false; // No more posts since we fetch all at once
    } catch (error) {
      console.error("Failed to fetch more posts:", error);
      return false;
    }
  },
}));

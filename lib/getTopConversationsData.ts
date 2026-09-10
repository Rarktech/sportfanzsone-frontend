import { cache } from "react";
import fetcher from "@/lib/fetcher";
import { getApiUrl } from "@/lib/apiConfig";
import { TopConversationsData } from "@/types";

export default cache(
  async function getTopConversationsData(): Promise<TopConversationsData> {
    try {
      const url = getApiUrl("/api/root/get_top_conversations");
      
      // Log API URL for debugging (server-side only)
      if (typeof window === 'undefined') {
        console.log(`[Server] Fetching top conversations from: ${url}`);
        console.log(`[Server] NEXT_PUBLIC_DOMAIN_URL: ${process.env.NEXT_PUBLIC_DOMAIN_URL || "not set"}`);
      }
      
      return await fetcher<TopConversationsData>(url);
    } catch (error) {
      // Enhanced error logging
      const errorMessage = error instanceof Error ? error.message : String(error);
      const url = getApiUrl("/api/root/get_top_conversations");
      
      console.error(`[Server] Failed to fetch top conversations data:`, {
        error: errorMessage,
        url: url,
        NEXT_PUBLIC_DOMAIN_URL: process.env.NEXT_PUBLIC_DOMAIN_URL || "not set"
      });
      
      // During build, if backend is unavailable, return empty data
      // ISR will retry on the next revalidation
      if (typeof window === 'undefined') {
        console.warn("Failed to fetch top conversations data during build:", errorMessage);
      }
      return { conversations: [] };
    }
  }
);

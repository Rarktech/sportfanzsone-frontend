import { cache } from "react";
import fetcher from "@/lib/fetcher";
import { getApiUrl } from "@/lib/apiConfig";
import { TopicPageData } from "@/types";

export default cache(
  async (club: string, query: string): Promise<TopicPageData> => {
    try {
      const params = new URLSearchParams();
      if (club) params.append("club", club);
      if (query) params.append("q", query);
      const queryString = params.toString();
      return await fetcher<TopicPageData>(
        `${getApiUrl("/api/pages/topics")}${queryString ? `?${queryString}` : ""}`
      );
    } catch (error) {
      // During build, if backend is unavailable, return empty data
      // ISR will retry on the next revalidation
      if (typeof window === 'undefined') {
        console.warn("Failed to fetch topics data during build:", error);
      }
      return { topics: [] };
    }
  }
);

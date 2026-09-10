import { cache } from "react";
import fetcher from "@/lib/fetcher";
import { getApiUrl } from "@/lib/apiConfig";
import { ClubPageData } from "@/types";

export default cache(async (league: string): Promise<ClubPageData> => {
  try {
    return await fetcher<ClubPageData>(
      `${getApiUrl("/api/pages/clubs")}?league=${league}`
    );
  } catch (error) {
    // During build, if backend is unavailable, return empty data
    // ISR will retry on the next revalidation
    if (typeof window === 'undefined') {
      console.warn("Failed to fetch clubs data during build:", error);
    }
    return { clubs: [] };
  }
});

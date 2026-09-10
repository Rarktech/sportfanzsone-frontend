import { cache } from "react";
import fetcher from "@/lib/fetcher";
import { getApiUrl } from "@/lib/apiConfig";
import { LeagueData, League, Club } from "@/types";

interface GetLeaguesData {
  leagues: League[];
  clubs: Club[];
}

export default cache(async (pinned: boolean): Promise<GetLeaguesData> => {
  try {
    const url = `${getApiUrl("/api/root/get_leagues")}?pinned=${pinned ? "true" : "false"}`;
    
    // Log API URL for debugging (server-side only)
    if (typeof window === 'undefined') {
      console.log(`[Server] Fetching leagues from: ${url}`);
      console.log(`[Server] NEXT_PUBLIC_DOMAIN_URL: ${process.env.NEXT_PUBLIC_DOMAIN_URL || "not set"}`);
    }
    
    return await fetcher<GetLeaguesData>(url);
  } catch (error) {
    // Enhanced error logging
    const errorMessage = error instanceof Error ? error.message : String(error);
    const url = `${getApiUrl("/api/root/get_leagues")}?pinned=${pinned ? "true" : "false"}`;
    
    console.error(`[Server] Failed to fetch leagues data:`, {
      error: errorMessage,
      url: url,
      NEXT_PUBLIC_DOMAIN_URL: process.env.NEXT_PUBLIC_DOMAIN_URL || "not set",
      pinned: pinned
    });
    
    // During build, if backend is unavailable, return empty data
    // ISR will retry on the next revalidation
    if (typeof window === 'undefined') {
      console.warn("Failed to fetch leagues data during build:", errorMessage);
    }
    return { leagues: [], clubs: [] };
  }
});

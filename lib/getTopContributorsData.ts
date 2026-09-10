import { cache } from "react";
import fetcher from "@/lib/fetcher";
import { getApiUrl } from "@/lib/apiConfig";
import { User } from "@/types";

export default cache(async function getTrendingPostsData(): Promise<{
  contributors: User[];
}> {
  return fetcher<{
    contributors: User[];
  }>(getApiUrl("/api/root/get_top_contributors"));
});

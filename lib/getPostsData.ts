import { cache } from "react";
import fetcher from "@/lib/fetcher";
import { getApiUrl } from "@/lib/apiConfig";
import { Post } from "@/types";

export default cache(async function getLeaguesData(): Promise<{
  posts: { posts: Post[] };
}> {
  return await fetcher<{ posts: { posts: Post[] } }>(getApiUrl("/api/user/get_posts"));
});

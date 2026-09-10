import { cache } from "react";
import fetcher from "@/lib/fetcher";
import { getApiUrl } from "@/lib/apiConfig";
import { Post } from "@/types";

export default cache(
  async (
    userId: string,
    offset: number = 0,
    limit: number = 1000000
  ): Promise<{ posts: Post[] }> => {
    return fetcher<{ posts: Post[] }>(
      `${getApiUrl(`/api/get_user_posts/${userId}`)}?offset=${offset}&limit=${limit}`
    );
  }
);

import { cache } from "react";
import fetcher from "@/lib/fetcher";
import { getApiUrl } from "@/lib/apiConfig";
import { Post } from "@/types";

export default cache(async (post: string): Promise<{ post: Post }> => {
  return fetcher<{ post: Post }>(
    getApiUrl(`/api/root/get_post/${post}`)
  );
});

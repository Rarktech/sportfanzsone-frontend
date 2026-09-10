import { cache } from "react";
import fetcher from "@/lib/fetcher";
import { getApiUrl } from "@/lib/apiConfig";
import { Comment } from "@/types";

export default cache(async (post: string): Promise<{ comments: Comment[] }> => {
  return fetcher<{ comments: Comment[] }>(
    getApiUrl(`/api/root/get_comment/${post}`)
  );
});

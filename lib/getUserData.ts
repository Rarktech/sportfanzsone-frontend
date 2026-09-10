import { cache } from "react";
import fetcher from "@/lib/fetcher";
import { getApiUrl } from "@/lib/apiConfig";
import { User } from "@/types";

export default cache(async (userId: string): Promise<{ user: User }> => {
  return fetcher<{ user: User }>(
    getApiUrl(`/api/get_user/${userId || ""}`)
  );
});

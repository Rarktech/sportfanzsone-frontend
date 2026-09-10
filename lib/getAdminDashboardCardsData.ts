import { cache } from "react";
import clientFetcher from "@/lib/clientFetcher";
import { getApiUrl } from "@/lib/apiConfig";

type GetAdminDashboardCardsData = {
  totalUsers: number;
  totalPosts: number;
  totalLeagues: number;
  totalClubs: number;
};
export default cache(
  async function getTrendingPostsData(): Promise<GetAdminDashboardCardsData> {
    return clientFetcher<GetAdminDashboardCardsData>(
      getApiUrl("/api/admin/get_dashboard_cards_data"),
      "GET"
    );
  }
);

export const dynamic = "force-dynamic";
import fetcher from "@/lib/fetcher";
import { getApiUrl } from "@/lib/apiConfig";
import { DashboardPageData } from "@/types";

export default function getDashboardData(): Promise<DashboardPageData> {
  return fetcher<DashboardPageData>(getApiUrl("/api/user/dashboard"));
}

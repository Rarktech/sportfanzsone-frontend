import getLeaguesData from "@/lib/getLeaguesData";
import LeaguesSectionClient from "./LeaguesSectionClient";

const LeaguesSection = async () => {
      try {
    const { leagues } = await getLeaguesData(true);
    return <LeaguesSectionClient initialLeagues={leagues || []} />;
  } catch (error) {
    console.error("Error fetching leagues:", error);
    // Pass empty array to let client component retry
    return <LeaguesSectionClient initialLeagues={[]} />;
  }
};

export default LeaguesSection;

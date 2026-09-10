import { League } from "@/types";
import LeaguesSectionClient from "./LeaguesSectionClient";

const LeaguesSection = ({ leagues }: { leagues: League[] }) => {
  return <LeaguesSectionClient initialLeagues={leagues || []} />;
};

export default LeaguesSection;

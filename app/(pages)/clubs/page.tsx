import { Suspense } from "react";
import getClubsData from "@/lib/getClubsData";
import TopicsSidebarAds from "@/app/(pages)/components/topics/TopicsSidebarAds";
import LoadingScreen from "@/app/components/ui/LoadingScreen";
import ClubsSectionClient from "@/app/(pages)/components/clubs/ClubsSectionClient";

export const revalidate = 300; // Revalidate every 5 minutes

async function ClubsContent({ searchParams }: { searchParams: { league?: string } }) {
  const leagueId = searchParams?.league;
  
  try {
    const { clubs } = await getClubsData(leagueId || "");

  return (
    <>
        <ClubsSectionClient initialClubs={clubs || []} leagueId={leagueId} />
      {/* Sidebar */}
      <div className="hidden md:flex min-h-screen w-120 mr-4 mt-4">
        <TopicsSidebarAds />
      </div>
    </>
  );
  } catch (error) {
    console.error("Error fetching clubs:", error);
    // Pass empty array to let client component retry
    return (
      <>
        <ClubsSectionClient initialClubs={[]} leagueId={leagueId} />
        {/* Sidebar */}
        <div className="hidden md:flex min-h-screen w-120 mr-4 mt-4">
          <TopicsSidebarAds />
      </div>
      </>
    );
  }
}

export default function Clubs({ searchParams }: { searchParams: { league?: string } }) {
  return (
    <Suspense fallback={<LoadingScreen size="medium" />}>
      <ClubsContent searchParams={searchParams} />
    </Suspense>
  );
}

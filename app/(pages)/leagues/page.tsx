import LeaguesSection from "@/app/(pages)/components/leagues/LeaguesSection";
import TopicsSidebarAds from "@/app/(pages)/components/topics/TopicsSidebarAds";
import getLeaguesData from "@/lib/getLeaguesData";

export const revalidate = 300; // Revalidate every 5 minutes

export default async function LeaguesPage() {
  try {
    const { leagues, clubs } = await getLeaguesData(false);

  return (
    <>
      {/* Main */}
      <div className="min-h-screen w-[100%] px-4 py-10">
        <main className="font-medium max-w-400 mx-auto">
            <LeaguesSection leagues={leagues || []} />
        </main>
      </div>

      {/* Sidebar */}
      <div className="hidden md:flex min-h-screen w-120 mr-4 mt-4">
        <TopicsSidebarAds />
      </div>
    </>
  );
  } catch (error) {
    console.error("Error fetching leagues data:", error);
    // Pass empty array to let client component retry
    return (
      <>
        {/* Main */}
        <div className="min-h-screen w-[100%] px-4 py-10">
          <main className="font-medium max-w-400 mx-auto">
            <LeaguesSection leagues={[]} />
          </main>
        </div>

        {/* Sidebar */}
        <div className="hidden md:flex min-h-screen w-120 mr-4 mt-4">
          <TopicsSidebarAds />
        </div>
      </>
    );
  }
}

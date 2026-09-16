"use client";

import { useState, useEffect } from "react";
import LeagueCard from "@/app/(root)/components/LeagueCard";
import Link from "next/link";
import clientFetcher from "@/lib/clientFetcher";
import { getApiUrl } from "@/lib/apiConfig";
import { League } from "@/types";

interface LeaguesSectionClientProps {
  initialLeagues: League[];
}

const LeaguesSectionClient = ({ initialLeagues }: LeaguesSectionClientProps) => {
  const [leagues, setLeagues] = useState<League[]>(initialLeagues || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLeagues = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await clientFetcher<{ leagues: League[] }>(
          `${getApiUrl("/api/root/get_leagues")}?pinned=true`
        );
        setLeagues(data?.leagues || []);
      } catch (err) {
        console.error("Failed to fetch leagues:", err);
        setError("Failed to load leagues");
      } finally {
        setLoading(false);
      }
    };

    // Fetch on initial mount if no initial leagues provided (client-side fallback)
    // This handles cases where server-side fetch failed
    if (!initialLeagues || initialLeagues.length === 0) {
      fetchLeagues();
    }
  }, [initialLeagues]);

  if (loading) {
    return (
      <section className="p-10 font-medium max-w-300 mx-auto">
        <h2 className="font-bold text-2xl sm:text-3xl md:text-4xl text-center mb-10">
          Fanszone
        </h2>
        <div className="flex justify-center items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-600"></div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="p-10 font-medium max-w-300 mx-auto">
        <h2 className="font-bold text-2xl sm:text-3xl md:text-4xl text-center mb-10">
          Error Fetching Leagues
        </h2>
        <p className="text-center text-red-500">Please try again later.</p>
      </section>
    );
  }

  if (!leagues || leagues.length === 0) {
    return (
      <section className="p-10 font-medium max-w-300 mx-auto">
        <h2 className="font-bold text-2xl sm:text-3xl md:text-4xl text-center mb-10">
          No Leagues Available
        </h2>
        <p className="text-center">Please check back later.</p>
      </section>
    );
  }

  return (
    <section className="p-10 font-medium max-w-300 mx-auto">
      <h2 id="tour-leagues-section" className="font-bold text-2xl sm:text-3xl md:text-4xl text-center mb-10">
        Fanszone
      </h2>
      <div className="flex justify-center items-center flex-wrap gap-8 mb-4">
        {leagues.slice(0, 12).map((league, index) => (
          <Link href={`/clubs?league=${league.id}`} key={league.id || index}>
            <LeagueCard
              leagueName={league.name}
              clubCount={league.clubCount}
              lastActivity={league.lastAccess}
              description={league.description}
              logo={league.logo}
              backgroundImage={league.backgroundImage}
            />
          </Link>
        ))}
      </div>
    </section>
  );
};

export default LeaguesSectionClient;

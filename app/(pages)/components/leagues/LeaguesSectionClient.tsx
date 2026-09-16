"use client";

import { useState, useEffect } from "react";
import type { DriveStep } from "driver.js";
import LeagueCard from "@/app/(root)/components/LeagueCard";
import Link from "next/link";
import { League } from "@/types";
import BackButton from "@/app/components/ui/BackButton";
import clientFetcher from "@/lib/clientFetcher";
import { getApiUrl } from "@/lib/apiConfig";
import { useTourStep } from "@/app/(user)/components/onboarding/useTourStep";

const tourSteps: DriveStep[] = [
  {
    element: "#tour-fanszone-heading",
    popover: {
      title: "This is Fanszone",
      description: "Browse every league on the platform from here.",
      side: "bottom",
    },
  },
  {
    element: "#tour-league-card",
    popover: {
      title: "Clubs inside a league",
      description: "Let's look inside a league — click Next to see its clubs.",
      side: "bottom",
    },
  },
];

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
          `${getApiUrl("/api/root/get_leagues")}?pinned=false`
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

  useTourStep("leagues", tourSteps, {
    resolveNextUrl: () => {
      const leagueId = document.getElementById("tour-league-card")?.dataset.leagueId;
      return leagueId ? `/clubs?league=${leagueId}` : null;
    },
  });

  if (loading) {
    return (
      <section className="max-w-300 mx-auto">
        <div className="flex gap-3">
          <BackButton />
          <h2 className="font-bold text-2xl sm:text-3xl md:text-4xl mb-10">
            Fanszone
          </h2>
        </div>
        <div className="flex justify-center items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-600"></div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="max-w-300 mx-auto">
        <div className="flex gap-3">
          <BackButton />
          <h2 className="font-bold text-2xl sm:text-3xl md:text-4xl mb-10">
            Fanszone
          </h2>
        </div>
        <p className="text-center text-red-500">An error occurred while loading leagues</p>
      </section>
    );
  }

  if (!leagues || leagues.length === 0) {
    return (
      <section className="max-w-300 mx-auto">
        <div className="flex gap-3">
          <BackButton />
          <h2 className="font-bold text-2xl sm:text-3xl md:text-4xl mb-10">
            Fanszone
          </h2>
        </div>
        <p className="text-center">Please check back later.</p>
      </section>
    );
  }

  return (
    <section className="max-w-300 mx-auto">
      <div className="flex gap-3">
        <BackButton />
        <h2 id="tour-fanszone-heading" className="font-bold text-2xl sm:text-3xl md:text-4xl mb-10">
          Fanszone
        </h2>
      </div>

      <div className="flex justify-center items-center flex-wrap gap-8 mb-4">
        {leagues.map((league, index) => (
          <Link
            href={`/clubs?league=${league.id}`}
            key={league.id || index}
            {...(index === 0
              ? { id: "tour-league-card", "data-league-id": league.id }
              : {})}
          >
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

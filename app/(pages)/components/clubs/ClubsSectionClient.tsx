"use client";

import { useState, useEffect } from "react";
import type { DriveStep } from "driver.js";
import ClubCard from "@/app/(pages)/components/clubs/ClubCard";
import { Club } from "@/types";
import BackButton from "@/app/components/ui/BackButton";
import clientFetcher from "@/lib/clientFetcher";
import { getApiUrl } from "@/lib/apiConfig";
import { useTourStep } from "@/app/(user)/components/onboarding/useTourStep";

const tourSteps: DriveStep[] = [
  {
    element: "#tour-clubs-heading",
    popover: {
      title: "Pick your clubs",
      description: "These are the clubs in this league — fan the ones you support.",
      side: "bottom",
    },
  },
  {
    element: "#tour-club-card",
    popover: {
      title: "Fan a club",
      description: "Click a club to visit its page, or fan it from your dashboard later.",
      side: "bottom",
    },
  },
];

interface ClubsSectionClientProps {
  initialClubs: Club[];
  leagueId?: string;
}

const ClubsSectionClient = ({ initialClubs, leagueId }: ClubsSectionClientProps) => {
  const [clubs, setClubs] = useState<Club[]>(initialClubs || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchClubs = async () => {
      try {
        setLoading(true);
        setError(null);
        const url = leagueId 
          ? `${getApiUrl("/api/pages/clubs")}?league=${leagueId}`
          : `${getApiUrl("/api/pages/clubs")}`;
        const data = await clientFetcher<{ clubs: Club[] }>(url);
        setClubs(data?.clubs || []);
      } catch (err) {
        console.error("Failed to fetch clubs:", err);
        setError("Failed to load clubs");
      } finally {
        setLoading(false);
      }
    };

    // Fetch on initial mount if no initial clubs provided (client-side fallback)
    // This handles cases where server-side fetch failed
    if (!initialClubs || initialClubs.length === 0) {
      fetchClubs();
    }
  }, [initialClubs, leagueId]);

  useTourStep("clubs", tourSteps);

  if (loading) {
    return (
      <div className="min-h-screen w-[100%] px-4 py-10">
        <main className="font-medium max-w-400 mx-auto">
          <section className="max-w-300 mx-auto">
            <div className="flex gap-3">
              <BackButton />
              <h2 className="font-bold text-2xl sm:text-3xl md:text-4xl mb-10">
                Choose Category
              </h2>
            </div>
            <div className="flex justify-center items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-600"></div>
            </div>
          </section>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen w-[100%] px-4 py-10">
        <main className="font-medium max-w-400 mx-auto">
          <section className="max-w-300 mx-auto">
            <div className="flex gap-3">
              <BackButton />
              <h2 className="font-bold text-2xl sm:text-3xl md:text-4xl mb-10">
                Choose Category
              </h2>
            </div>
            <p className="text-center mt-10 text-red-500">An error occurred while loading clubs</p>
          </section>
        </main>
      </div>
    );
  }

  if (!clubs || clubs.length === 0) {
    return (
      <div className="min-h-screen w-[100%] px-4 py-10">
        <main className="font-medium max-w-400 mx-auto">
          <section className="max-w-300 mx-auto">
            <div className="flex gap-3">
              <BackButton />
              <h2 className="font-bold text-2xl sm:text-3xl md:text-4xl mb-10">
                Choose Category
              </h2>
            </div>
            <p className="text-center mt-10">No clubs available</p>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-[100%] px-4 py-10">
      <main className="font-medium max-w-400 mx-auto">
        <section className="max-w-300 mx-auto">
          <div className="flex gap-3">
            <BackButton />
            <h2 id="tour-clubs-heading" className="font-bold text-2xl sm:text-3xl md:text-4xl mb-10">
              Choose Category
            </h2>
          </div>

          <div className="flex justify-center items-center flex-wrap gap-8">
            {clubs.map((club, index) => (
              <div key={club.id || index} {...(index === 0 ? { id: "tour-club-card" } : {})}>
                <ClubCard club={club} />
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default ClubsSectionClient;

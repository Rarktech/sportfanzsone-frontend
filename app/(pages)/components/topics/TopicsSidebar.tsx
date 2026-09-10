"use client";

import { useEffect, useState } from "react";
import ContributorCard from "@/app/(pages)/components/ContributorCard";
import clientFetcher from "@/lib/clientFetcher";
import { User } from "@/types";
import Image from "next/image";
import Link from "next/link";
import AdvertisementsDisplay from "@/app/components/ui/AdvertisementsDisplay";

const TopicsSidebar = () => {
  const [contributors, setContributors] = useState<Array<{ user: User } | User>>([]);
  const [participants, setParticipants] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get clubId from URL
        const searchParams = new URLSearchParams(window.location.search);
        const clubId = searchParams.get('club');
        
        // Fetch contributors with clubId filter
        const contributorsUrl = clubId 
          ? `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/root/get_top_contributors?clubId=${clubId}`
          : `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/root/get_top_contributors`;
          
        const contributorsResponse = await clientFetcher<{ contributors: any[] }>(contributorsUrl);
        setContributors(contributorsResponse?.contributors || []);

        // Fetch recent participants only if clubId is available
        if (clubId) {
          const participantsResponse = await clientFetcher<{ participants: User[] }>(
            `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/root/get_recent_participants?clubId=${clubId}`
          );
          setParticipants(participantsResponse?.participants || []);
        } else {
          setParticipants([]);
        }
      } catch (err) {
        console.error("Failed to fetch data:", err);
        setError("Failed to load data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="w-full h-fit">
        <div className="p-6 bg-white border-2 border-gray-200 rounded-xl">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-24 mb-4"></div>
            <div className="grid grid-cols-3 gap-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <div className="h-12 w-12 bg-gray-200 rounded-full"></div>
                  <div className="h-3 bg-gray-200 rounded w-12"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-fit space-y-4">
      {/* Top Contributors */}
      <div className="p-6 bg-white border-2 border-gray-200 rounded-xl">
        <span className="text-gray-500 text-sm inline-block mb-4">
          Top Contributors
        </span>
        {error || !contributors || contributors.length === 0 ? (
          <p>No contributors to show</p>
        ) : (
          <div className="max-h-96 overflow-y-auto space-y-2">
            {contributors.slice(0, 10).map((contributor, id) => {
              const user = "user" in contributor ? contributor.user : contributor;
              return <ContributorCard key={id} user={user} />;
            })}
          </div>
        )}
      </div>

      {/* Recent Participants */}
      <div className="p-6 bg-white border-2 border-gray-200 rounded-xl">
        <span className="text-gray-500 text-sm inline-block mb-4">
          Recent Participants
        </span>
        <div className="space-y-3 max-h-48 overflow-y-auto">
          {participants.map((participant, id) => (
            <div key={id} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full overflow-hidden">
                <img
                  src={participant.profileImageUrl || "/images/gray.png"}
                  alt={`${participant.firstName} ${participant.lastName}`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {participant.firstName} {participant.lastName}
                </p>
                <p className="text-xs text-gray-500">@{participant.username}</p>
              </div>
            </div>
          ))}
          {participants.length === 0 && (
            <p className="text-sm text-gray-500">No recent participants</p>
          )}
        </div>
      </div>


      {/* Sidebar Advertisement */}
      <AdvertisementsDisplay 
        adType="sidebar_rectangle" 
        className="w-full"
      />
    </div>
  );
};

export default TopicsSidebar;
